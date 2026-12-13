#!/usr/bin/env node
// Usage: hugo-yore-pdf
//   --site <site dir>
//   --start <docs start path>
//   [--start <another start path> ...]
//   --out <output file>
//   [--base <live site URL>]
//   [--title <title>]
//   [--author <author>]
//   [--icc <sRGB profile>]
//   [--pdfa]
//   [--optimize]
// --start can be repeated: each start page's sidebar is read in the order given and all of them are merged into one PDF.
// With --pdfa the output declares PDF/A-2b through @cantoo/pdf-lib's convertToPDFA() (file ID, sRGB output intent, XMP).
// The declaration is not validated here, so check the result with veraPDF. Without --pdfa none of it is applied.
// --optimize (linearization, object streams, recompression) needs the `qpdf` binary on PATH and is skipped with a warning when it is missing.

// cSpell:ignore linearization cantoo qpdf pdfa hrefs dests annot annots Flate
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { copyFile, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFString } from '@cantoo/pdf-lib';
import { chromium } from 'playwright';

const startTime = performance.now();
const run = promisify(execFile);

const { values } = parseArgs({
	options: {
		site: { type: 'string' },
		start: { type: 'string', multiple: true },
		out: { type: 'string' },
		base: { type: 'string' },
		title: { type: 'string' },
		author: { type: 'string' },
		icc: { type: 'string' },
		pdfa: { type: 'boolean' },
		optimize: { type: 'boolean' },
	},
});
const { site, start: startArgs, out, base } = values;
if (!site || !startArgs?.length || !out) {
	console.error(
		'Missing arguments. Usage: hugo-yore-pdf --site <site dir> --start <docs start path> [--start <another start path> ...] --out <output file> [--base <live site URL>] [--title <title>] [--author <author>] [--icc <sRGB profile>] [--pdfa] [--optimize]',
	);
	process.exit(1);
}
const root = path.resolve(site);

// Normalize slashes so `docs`, `/docs` and `/docs/` all mean the same start path
const startPaths = startArgs.map((arg) => {
	const trimmed = arg.replace(/^\/+|\/+$/g, '');
	return trimmed ? `/${trimmed}/` : '/';
});

// ES modules and CSS require a correct Content-Type or the browser refuses to load them (this is how MathJax broke)
const mime = {
	'.html': 'text/html',
	'.js': 'text/javascript',
	'.mjs': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.woff2': 'font/woff2',
	'.woff': 'font/woff',
	'.ttf': 'font/ttf',
	'.otf': 'font/otf',
};

// file:// cannot resolve root-relative assets, so serve the site with a static server
const server = http.createServer((req, res) => {
	let file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
	if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
	if (!existsSync(file)) return res.writeHead(404).end();
	res.writeHead(200, { 'content-type': mime[path.extname(file)] ?? 'application/octet-stream' });
	createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const origin = `http://localhost:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage();

// Wait until every stylesheet has loaded and the fonts the page actually uses are ready.
// Stylesheets first: document.fonts only learns about @font-face rules once their stylesheet is parsed, so fonts.ready can resolve too early before that.
// Then two animation frames so style and layout have run and the browser has started fetching the fonts that are really used (@font-face loads lazily).
// We deliberately do not call FontFace.load() on every face: with unicode-range subsets (e.g. CJK) that would download every slice.
// Call this only after emulateMedia, since the font faces here live inside @media print.
async function waitForStyles(target) {
	await target.evaluate(async () => {
		const settled = (l) =>
			l.sheet
				? null
				: new Promise((resolve) => {
						l.addEventListener('load', resolve, { once: true });
						l.addEventListener('error', resolve, { once: true });
					});
		const timeout = new Promise((resolve) => setTimeout(resolve, 15000));
		await Promise.race([
			Promise.all([...document.querySelectorAll('link[rel="stylesheet"]')].map(settled)),
			timeout,
		]);
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		await document.fonts.ready;
	});
}

// Read each start page's sidebar in the order given. Sidebar DOM order is the document order, so no need to recompute the sort
// A page that appears twice is kept once, at its first position. Depth is counted from the start page it came from
const entries = new Map();
let lang = '';
let docTitle;
let docAuthor;
let fontCss = [];
for (const [i, start] of startPaths.entries()) {
	await page.goto(origin + start, { waitUntil: 'load' });
	await waitForStyles(page);
	const hrefs = await page.$$eval('#docs-nav-body a[href]', (as) => as.map((a) => a.pathname));
	if (!hrefs.length) {
		console.error(`No sidebar links found at ${start}. Check the --start path.`);
		process.exit(1);
	}
	// Document metadata comes from the first start page unless overridden on the command line
	if (i === 0) {
		lang = await page.evaluate(() => document.documentElement.lang);
		docTitle = values.title ?? (await page.title());
		docAuthor = values.author ?? (await page.$eval('meta[name="author"]', (m) => m.content).catch(() => ''));
		fontCss = await page.$$eval('link[rel="stylesheet"]', (ls) => ls.map((l) => l.href));
	}
	for (const url of [start, ...hrefs]) {
		if (!url.startsWith(start) || entries.has(url)) continue;
		entries.set(url, { url, depth: url.split('/').length - start.split('/').length });
	}
}
const urls = [...entries.keys()];

const parts = new Array(urls.length);
let next = 0;
const workers = Array.from(
	{ length: Math.min(urls.length, Math.min(8, Math.max(4, availableParallelism()))) },
	async () => {
		const tab = await browser.newPage({ viewport: { width: 643, height: 900 }, reducedMotion: 'reduce' });
		await tab.emulateMedia({ media: 'print' });
		while (next < urls.length) {
			const i = next++;
			const url = urls[i];
			await tab.goto(origin + url, { waitUntil: 'load' });
			// MathJax typesets asynchronously in a router hook, so load does not mean it has finished
			if (await tab.$('#yore-math-style')) {
				await tab.waitForFunction(() => window.MathJax?.typesetPromise);
				await tab.evaluate(() => window.MathJax.typesetPromise());
			}
			// Charts initialize only when scrolled into view, so visit each one and wait for it to draw
			for (const chart of await tab.locator('[data-module="chart"]').all()) {
				await chart.scrollIntoViewIfNeeded();
				await chart.locator('canvas, svg').first().waitFor();
			}
			// Last, so fonts pulled in by MathJax or charts are covered too
			await waitForStyles(tab);
			const title = await tab.locator('h1').first().innerText();
			const pdf = await PDFDocument.load(await tab.pdf({ preferCSSPageSize: true, printBackground: true }));
			parts[i] = {
				url,
				title,
				pdf,
				names: readDests(pdf),
				depth: entries.get(url).depth,
			};
			console.log(url);
		}
		await tab.close();
	},
);
await Promise.all(workers);

// Chromium emits in-page anchors (footnotes etc.) as named destinations and the name table is lost on merge, so convert them to page numbers first
function readDests(doc) {
	const names = new Map();
	const dests = doc.catalog.lookupMaybe(PDFName.of('Dests'), PDFDict);
	for (const [key] of dests?.entries() ?? []) {
		const arr = dests.lookup(key);
		if (!(arr instanceof PDFArray)) continue;
		const page = doc.getPages().findIndex((p) => p.ref === arr.get(0));
		if (page >= 0) names.set(key.decodeText(), { page });
	}
	return names;
}

const tocTitle = lang.startsWith('zh') ? '目錄' : 'Contents';
const escape = (s) => s.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
async function renderToc(firstPage) {
	let n = firstPage;
	const rows = parts.map((p) => {
		const row = `<li class="${p.depth <= 1 ? 'chapter' : ''}" style="margin-left:${p.depth * 1.5}em"><a href="${origin + p.url}"><span>${escape(p.title)}</span><span class="dots"></span><span>${n}</span></a></li>`;
		n += p.pdf.getPageCount();
		return row;
	});
	// The font faces live inside @media print, so they only exist while print media is emulated
	await page.emulateMedia({ media: 'print' });
	await page.setContent(
		`${fontCss.map((href) => `<link rel="stylesheet" href="${href}">`).join('')}<style>
		@page { size: A4; margin: 26mm 20mm 22mm; }
		body { margin: 0; font: 11pt/1.45 'Times New Roman', Times, serif; color: #000; }
		h1 { margin: 0.67in 0 0.4in; font-size: 24.75pt; font-weight: 500; }
		ul { margin: 0; padding: 0; }
		li { list-style: none; break-inside: avoid; padding: 1.5pt 0; }
		li.chapter { margin-top: 10pt; font-weight: bold; }
		a { display: flex; align-items: baseline; color: inherit; text-decoration: none; }
		.dots { flex: 1; margin: 0 0.4em; border-bottom: 1px dotted #000; }
	</style><h1>${tocTitle}</h1><ul>${rows.join('')}</ul>`,
		{ waitUntil: 'load' },
	);
	await waitForStyles(page);
	return PDFDocument.load(await page.pdf({ preferCSSPageSize: true }));
}

const toc = await renderToc(1);
const tocPages = toc.getPageCount();

// Disable pdf-lib's automatic Producer/dates so the metadata below is the only source
const merged = await PDFDocument.create({ updateMetadata: false });
for (const doc of [toc, ...parts.map((p) => p.pdf)]) {
	for (const p of await merged.copyPages(doc, doc.getPageIndices())) merged.addPage(p);
}

// Document properties: viewers show the title in the window bar and search tools index it
// SOURCE_DATE_EPOCH makes builds reproducible when set
const now = process.env.SOURCE_DATE_EPOCH ? new Date(Number(process.env.SOURCE_DATE_EPOCH) * 1000) : new Date();
merged.setTitle(docTitle);
if (docAuthor) merged.setAuthor(docAuthor);
merged.setCreator('hugo-yore-pdf');
merged.setProducer('hugo-yore-pdf (Chromium + pdf-lib)');
merged.setCreationDate(now);
merged.setModificationDate(now);
// The document language lets screen readers and text-to-speech pick the right voice
if (lang) merged.setLanguage(lang);

// Opening behavior: show the bookmark panel and put the title (not the file name) in the window bar
merged.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
merged.catalog.getOrCreateViewerPreferences().setDisplayDocTitle(true);
// Open on the first page at fit-width zoom, so every reader starts from the same view
merged.catalog.set(PDFName.of('OpenAction'), merged.context.obj([merged.getPages()[0].ref, 'FitH', null]));

// Page numbers are rendered by Chromium and stamped on as form XObjects. That embeds the font (PDF/A requires it) without a font file or extra dependency
const bodyCount = merged.getPageCount() - tocPages;
const boxW = 40;
const boxH = 14;
// Distance from the top of the box to the text baseline, so the number sits 47pt below the top edge of the page
const baseline = 10.4;
await page.setContent(`<style>
	@page { size: ${boxW}pt ${boxH}pt; margin: 0; }
	body { margin: 0; font: 10pt/${boxH}pt 'Times New Roman', Times, serif; color: #000; text-align: center; }
	div { width: ${boxW}pt; height: ${boxH}pt; overflow: hidden; }
	div:not(:last-child) { break-after: page; }
</style>${Array.from({ length: bodyCount }, (_, i) => `<div>${i + 1}</div>`).join('')}`);
const numbers = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true }));
if (numbers.getPageCount() < bodyCount)
	throw new Error(`Page number overlay has ${numbers.getPageCount()} pages, expected ${bodyCount}`);
const stamps = await merged.embedPdf(
	numbers,
	Array.from({ length: bodyCount }, (_, i) => i),
);
merged
	.getPages()
	.slice(tocPages)
	.forEach((p, i) => {
		p.drawPage(stamps[i], { x: (p.getWidth() - boxW) / 2, y: p.getHeight() - (47 - baseline) - boxH });
	});

const { context } = merged;

// convertToPDFA() adds the file ID, sRGB output intent and XMP (kept in sync with the Info dictionary on save). It would pick a random ID, so set a deterministic one first to keep builds reproducible
if (values.pdfa) {
	const fileId = createHash('md5')
		.update(`${docTitle}|${now.toISOString()}|${merged.getPageCount()}`)
		.digest('hex')
		.toUpperCase();
	context.trailerInfo.ID = context.obj([PDFHexString.of(fileId), PDFHexString.of(fileId)]);
	merged.convertToPDFA({
		conformance: '2B',
		...(values.icc && { iccProfile: new Uint8Array(await readFile(values.icc)) }),
	});
}

// Page labels make the viewer's page box match the printed numbers: the TOC shows i, ii, iii and the body restarts at 1
merged.catalog.set(
	PDFName.of('PageLabels'),
	context.obj({ Nums: [0, { S: 'r' }, tocPages, { S: 'D', St: 1 }] }),
);

// pdf-lib has no bookmark API, so /Outlines is written by hand. Titles use hex strings to store CJK text
const pages = merged.getPages();
const nodes = [{ title: tocTitle, depth: 0, page: 0 }];
let pageIdx = tocPages;
for (const part of parts) {
	nodes.push({ title: part.title, depth: part.depth, page: pageIdx });
	pageIdx += part.pdf.getPageCount();
}

// Nest bookmarks by URL depth so the panel mirrors the docs hierarchy. The stack finds the nearest shallower ancestor even if a level is skipped
const roots = [];
const stack = [];
for (const node of nodes) {
	node.children = [];
	node.ref = context.nextRef();
	// Top level stays expanded and deeper levels start collapsed
	node.open = node.depth < 1;
	while (stack.length && stack.at(-1).depth >= node.depth) stack.pop();
	(stack.length ? stack.at(-1).children : roots).push(node);
	stack.push(node);
}

// /Count is the number of descendants visible right now. A negative value marks a collapsed node
const visibleCount = (node) =>
	node.children.reduce((sum, child) => sum + 1 + (child.open ? visibleCount(child) : 0), 0);

const outlinesRef = context.nextRef();
function writeOutline(list, parentRef) {
	list.forEach((node, i) => {
		context.assign(
			node.ref,
			context.obj({
				Title: PDFHexString.fromText(node.title),
				Parent: parentRef,
				...(i > 0 && { Prev: list[i - 1].ref }),
				...(i < list.length - 1 && { Next: list[i + 1].ref }),
				...(node.children.length && {
					First: node.children[0].ref,
					Last: node.children.at(-1).ref,
					Count: (node.open ? 1 : -1) * visibleCount(node),
				}),
				Dest: [pages[node.page].ref, PDFName.of('Fit')],
			}),
		);
		writeOutline(node.children, node.ref);
	});
}
writeOutline(roots, outlinesRef);
context.assign(
	outlinesRef,
	context.obj({
		Type: 'Outlines',
		First: roots[0].ref,
		Last: roots.at(-1).ref,
		Count: visibleCount({ children: roots }),
	}),
);
merged.catalog.set(PDFName.of('Outlines'), outlinesRef);

// Links point to the build-time localhost and break after merging, so rewrite them as internal PDF jumps
const pdfPages = merged.getPages();
const starts = [];
let offset = tocPages;
for (const part of parts) {
	starts.push(offset);
	offset += part.pdf.getPageCount();
}
// XYZ with an explicit top edge lands at the same spot in every viewer, while /Fit leaves the scroll position up to the viewer
const goto = (page) => {
	const { x, y, height } = pdfPages[page].getMediaBox();
	return context.obj([pdfPages[page].ref, 'XYZ', x, y + height, null]);
};

pdfPages.forEach((page, i) => {
	const annots = page.node.Annots();
	const k = starts.findLastIndex((start) => start <= i);
	for (let j = 0; annots && j < annots.size(); j++) {
		const annot = annots.lookup(j, PDFDict);
		const name = annot.get(PDFName.of('Dest'));
		if (name instanceof PDFName) {
			const dest = parts[k]?.names.get(name.decodeText());
			if (dest) annot.set(PDFName.of('Dest'), goto(starts[k] + dest.page));
			else annot.delete(PDFName.of('Dest'));
			continue;
		}
		const uri = annot
			.lookupMaybe(PDFName.of('A'), PDFDict)
			?.lookupMaybe(PDFName.of('URI'), PDFString)
			?.decodeText();
		if (!uri?.startsWith(origin)) continue;
		const { pathname, search, hash } = new URL(uri);
		const target = parts.findIndex((part) => part.url === pathname);
		annot.delete(PDFName.of('A'));
		if (target >= 0) {
			const dest = parts[target].names.get(decodeURIComponent(hash.slice(1)));
			annot.set(PDFName.of('Dest'), dest ? goto(starts[target] + dest.page) : goto(starts[target]));
		} else if (base) {
			// Pages outside the docs are not in the PDF, so point them back to the live URL
			annot.set(
				PDFName.of('A'),
				context.obj({ S: 'URI', URI: PDFString.of(new URL(pathname + search + hash, base).href) }),
			);
		}
	}
});

await writeFile(out, await merged.save());

// Linearization (fast web view), object streams and stronger Flate recompression. pdf-lib can do none of these, so qpdf rewrites the file
async function optimize(file) {
	// Ubuntu's AppArmor profile (26.04+) only lets qpdf open certain extensions in certain directories,
	// so qpdf works on .pdf copies in the temp dir, whatever --out is
	let dir;
	const staged = `${file}.opt`;
	try {
		dir = await mkdtemp(path.join(tmpdir(), 'yore-'));
		const input = path.join(dir, 'in.pdf');
		const output = path.join(dir, 'out.pdf');
		await copyFile(file, input);
		// --newline-before-endstream keeps an EOL before every endstream, which PDF/A-2 (ISO 19005-2, 6.1.7.1) requires and qpdf omits by default.
		// Exit code 3 means "finished with warnings" and the output is still written
		await run('qpdf', [
			'--linearize',
			'--object-streams=generate',
			'--compress-streams=y',
			'--recompress-flate',
			'--compression-level=9',
			'--newline-before-endstream',
			input,
			output,
		]).catch((e) => {
			if (e.code !== 3) throw e;
		});
		await run('qpdf', ['--check-linearization', output]);
		// The temp dir may be on another filesystem, so copy next to the target first, then rename atomically
		await copyFile(output, staged);
		await rename(staged, file);
	} catch (e) {
		console.warn(
			e.code === 'ENOENT'
				? 'qpdf not found, skipping optimization'
				: `qpdf optimization failed, keeping the unoptimized file: ${e.stderr || e.message}`,
		);
	} finally {
		await rm(staged, { force: true });
		if (dir) await rm(dir, { recursive: true, force: true });
	}
}
if (values.optimize) await optimize(out);

await browser.close();
server.close();

console.log(`hugo-yore-pdf: Done in ${((performance.now() - startTime) / 1000).toFixed(1)} seconds`);
