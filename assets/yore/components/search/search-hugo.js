import delegateEvent from 'delegate-it';

const modal = document.getElementById('yr-search');

if (modal) {
	const input = modal.querySelector('.yr-search-input');
	const clearBtn = modal.querySelector('.yr-search-clear');
	const summary = modal.querySelector('.yr-search-summary');
	const list = modal.querySelector('.yr-search-results');
	const body = modal.querySelector('.yr-search-body');
	const footer = modal.querySelector('.yr-search-footer');
	const clientURL = modal.dataset.searchClient;
	const label = JSON.parse(modal.dataset.labels || '{}');
	const triggers = '#pf-custom-icon-desktop, #pf-custom-icon-mobile';
	const HIGHLIGHT = 'yr-search';

	// Safari reports isComposing=false on the IME-confirming keydown, keyCode 229 still marks it
	const isComposing = (e) => e.isComposing || e.keyCode === 229;

	let clientPromise;
	const getClient = () => {
		clientPromise ??= import(clientURL).then(async ({ createSearch }) => {
			const client = createSearch();
			await client.init();
			return client;
		});
		return clientPromise;
	};
	const preload = () => getClient().catch(() => {});

	// top layer exit animation (needs overlay + discrete display transitions, else fall back to data-closing)
	let displayTransition;
	const canTransitionDisplay = () => {
		if (displayTransition !== undefined) return displayTransition;
		if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) return false;
		const probe = document.createElement('div');
		probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
		document.body.appendChild(probe);
		void getComputedStyle(probe).display; // force style flush so the transition starts
		probe.style.display = 'none';
		displayTransition = getComputedStyle(probe).display === 'block';
		probe.remove();
		return displayTransition;
	};
	const supportsTopLayerExit = () => window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
	const closeTopLayer = async () => {
		if (!modal.open) return;
		if (!supportsTopLayerExit()) {
			modal.setAttribute('data-closing', '');
			const animations = modal.getAnimations({ subtree: true });
			if (animations.length) {
				await Promise.race([
					Promise.allSettled(animations.map((a) => a.finished)),
					new Promise((r) => setTimeout(r, 2000)),
				]);
			}
			if (!modal.hasAttribute('data-closing')) return;
			modal.removeAttribute('data-closing');
		}
		modal.close();
	};
	// Esc, request-close and light dismiss: animate the exit where the browser cannot do it natively
	modal.addEventListener('cancel', (e) => {
		if (supportsTopLayerExit()) return;
		e.preventDefault();
		void closeTopLayer();
	});

	// light dismiss fallback where dialog closedby is missing (Safari)
	if (!('closedBy' in HTMLDialogElement.prototype)) {
		// test the pointer position, not event.target: the dialog is also the target for its own padding and gaps
		const outside = (e) => {
			const r = modal.getBoundingClientRect();
			return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
		};
		let pressedOutside = false;
		modal.addEventListener('pointerdown', (e) => {
			pressedOutside = outside(e);
		});
		// press and release must both be outside, so a selection drag ending on the backdrop does not dismiss
		modal.addEventListener('pointerup', (e) => {
			if (pressedOutside && outside(e)) void closeTopLayer();
		});
	}

	// invoker commands fallback (command="show-modal" / "request-close" in markup)
	if (!('commandForElement' in HTMLButtonElement.prototype)) {
		delegateEvent(triggers, 'click', () => open());
		modal.querySelector('.yr-search-close').addEventListener('click', closeTopLayer);
	}

	// highlight via CSS Custom Highlight API, <mark> fallback
	const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const clearHighlight = () => CSS.highlights?.delete(HIGHLIGHT);
	const highlight = (root, query) => {
		clearHighlight();
		const terms = query
			.replace(/"/g, ' ')
			.trim()
			.split(/\s+/)
			.filter(Boolean)
			.toSorted((a, b) => b.length - a.length);
		if (!terms.length) return;
		const re = new RegExp(terms.map(escapeRegex).join('|'), 'gi');
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		const nodes = [];
		for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
		const ranges = [];
		for (const node of nodes) {
			const matches = [...node.data.matchAll(re)];
			if (!matches.length) continue;
			if (CSS.highlights) {
				for (const m of matches) {
					const range = new Range();
					range.setStart(node, m.index);
					range.setEnd(node, m.index + m[0].length);
					ranges.push(range);
				}
			} else {
				const frag = document.createDocumentFragment();
				let last = 0;
				for (const m of matches) {
					frag.append(node.data.slice(last, m.index));
					const mark = document.createElement('mark');
					mark.textContent = m[0];
					frag.append(mark);
					last = m.index + m[0].length;
				}
				frag.append(node.data.slice(last));
				node.replaceWith(frag);
			}
		}
		if (ranges.length) CSS.highlights.set(HIGHLIGHT, new Highlight(...ranges));
	};

	// footer hints
	const isApple = /Mac|iPhone|iPad/i.test(navigator.userAgentData?.platform || navigator.platform || '');
	footer.replaceChildren(
		...[
			['↑↓', label.navigate || 'navigate'],
			['↵', label.select || 'select'],
			['esc', label.close || 'close'],
			[isApple ? '⌘K' : 'Ctrl K', label.toggle || 'toggle'],
		].map(([key, text]) => {
			const hint = document.createElement('span');
			hint.className = 'yr-search-hint';
			const kbd = document.createElement('kbd');
			kbd.textContent = key;
			hint.append(kbd, text);
			return hint;
		}),
	);

	// idle | results | none, styled through #yr-search[data-state]
	const setState = (state) => {
		modal.dataset.state = state;
	};

	let seq = 0;
	let timer;
	const reset = () => {
		seq++;
		clearTimeout(timer);
		input.value = '';
		clearBtn.hidden = true;
		setState('idle');
		summary.textContent = '';
		list.replaceChildren();
		clearHighlight();
	};
	modal.addEventListener('close', reset);
	new MutationObserver(() => {
		const root = document.documentElement;
		const gap = modal.open ? `${innerWidth - root.clientWidth}px` : '';
		root.style.paddingRight = gap;
		root.style.overflow = modal.open ? 'hidden' : '';
	}).observe(modal, { attributeFilter: ['open'] });

	const open = () => {
		if (modal.open) return;
		modal.showModal(); // autofocus on the input moves focus
		preload();
	};

	const run = async () => {
		const query = input.value.trim();
		const ticket = ++seq;
		if (!query) {
			setState('idle');
			summary.textContent = '';
			list.replaceChildren();
			clearHighlight();
			return;
		}
		let data;
		try {
			const client = await getClient();
			data = await client.search(query, { limit: 30, groupByPage: true });
		} catch {
			if (ticket === seq) summary.textContent = label.error || 'Search failed';
			return;
		}
		if (ticket !== seq) return;
		const { results } = data;
		setState(results.length ? 'results' : 'none');
		summary.textContent = results.length
			? (label.count || '{n} results').replace('{n}', results.length)
			: label.none || 'No results';
		list.replaceChildren(
			...results.map((g) => {
				const hit = g.hits[0];
				const li = document.createElement('li');
				li.className = 'yr-search-result';
				const link = document.createElement('a');
				link.className = 'yr-search-link';
				link.href = hit.url;
				link.textContent = g.hierarchy[g.hierarchy.length - 1] || hit.title;
				li.append(link);
				if (hit.snippet) {
					const excerpt = document.createElement('p');
					excerpt.className = 'yr-search-excerpt';
					excerpt.textContent = hit.snippet;
					li.append(excerpt);
				}
				return li;
			}),
		);
		highlight(list, query);
		body.scrollTop = 0;
	};

	const setInput = (value) => {
		input.value = value;
		input.focus();
		input.dispatchEvent(new Event('input'));
	};
	const focusFirstResult = () => list.querySelector('a')?.focus();

	input.addEventListener('input', () => {
		clearBtn.hidden = !input.value;
		clearTimeout(timer);
		timer = setTimeout(run, 120);
	});
	input.addEventListener('focus', () => {
		preload();
	});
	input.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			if (isComposing(e)) return; // Enter confirms the IME candidate
			focusFirstResult();
		} else if (e.key === 'ArrowDown' && !isComposing(e)) {
			e.preventDefault();
			focusFirstResult();
		}
	});
	clearBtn.addEventListener('click', () => setInput(''));

	// results: arrows move, typing or "/" or backspace goes back to the input
	const scrollToCenter = (el, instant) => {
		const top = el.offsetTop - body.offsetTop - body.clientHeight / 2 + el.offsetHeight / 2;
		body.scrollTo({ top, behavior: instant ? 'instant' : 'smooth' });
	};
	list.addEventListener('keydown', (e) => {
		const link = e.target.closest('a');
		if (!link || isComposing(e)) return;
		const li = link.closest('li');
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const next = e.key === 'ArrowDown' ? li.nextElementSibling : li.previousElementSibling;
			if (next) {
				next.querySelector('a').focus();
				scrollToCenter(next, e.repeat);
			} else if (e.key === 'ArrowUp') {
				input.focus();
			}
		} else if (e.key === 'Backspace') {
			e.preventDefault();
			setInput(input.value.slice(0, -1));
		} else if (e.key === '/') {
			e.preventDefault();
			input.focus();
		} else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
			e.preventDefault();
			setInput(input.value + e.key);
		}
	});
	// a chosen result is followed by swup, close the dialog right away
	// cmd/ctrl + click opens a new tab, so the modal stays open
	list.addEventListener('click', (e) => {
		if (e.metaKey || e.ctrlKey) return;
		if (e.target.closest('a.yr-search-link')) modal.close();
	});

	// triggers: opening is declarative (command="show-modal"), only warm up the client here
	['pointerover', 'focusin', 'touchstart'].forEach((type) =>
		delegateEvent(triggers, type, preload, { passive: true }),
	);
	document.addEventListener('keydown', (e) => {
		if (e.repeat || isComposing(e)) return;
		if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.key?.toLowerCase() !== 'k') return;
		if (!modal.open && document.activeElement?.closest('input, textarea, [contenteditable]')) return;
		e.preventDefault();
		if (modal.open) void closeTopLayer();
		else open();
	});

	window.yrSearchClose = () => modal.open && modal.close();
}
