import delegateEvent from 'delegate-it';
import { swup } from 'yore-main';
import * as CookieConsent from '../../lib/cookieconsent/cookieconsent.esm.js';
import { enabledCategories as enabledCategoriesParam, hasSwitcher } from '@params';
import userConfig from './config.js';

declare global {
	interface Window {
		CookieConsent: typeof CookieConsent;
	}
}

interface Section {
	title?: string;
	description?: string;
	linkedCategory?: string;
}

interface Translation {
	preferencesModal: { sections: Section[] };
}

interface CategoryConfig {
	enabled?: boolean;
	readOnly?: boolean;
	autoClear?: { cookies: { name: RegExp }[] };
}

const scriptEl = document.getElementById('cookie-consent-script') as HTMLElement;
const lang = scriptEl.dataset.lang ?? '';
const translationURL = scriptEl.dataset.translationUrl ?? '';

const _categoryDefaults: Record<string, CategoryConfig> = {
	necessary: { enabled: true, readOnly: true },
	functional: { autoClear: { cookies: [{ name: /^yore-/ }] } },
	analytics: { autoClear: { cookies: [{ name: /^(_ga|_gid)/ }] } },
};

const enabledCategories = enabledCategoriesParam ?? [];

const categories: Record<string, CategoryConfig> = {};
for (const name of enabledCategories) {
	categories[name] = _categoryDefaults[name] ?? {};
}

function addCategory({
	name,
	categoryConfig = {},
	section = {},
}: {
	name: string;
	categoryConfig?: CategoryConfig;
	section?: { title?: string; description?: string };
}): void {
	categories[name] = categoryConfig;

	if (!section.title && !section.description) return;

	const sections = translation!.preferencesModal.sections;
	const existingIndex = sections.findIndex((s) => s.linkedCategory === name);
	const newSection: Section = { ...section, linkedCategory: name };

	if (existingIndex !== -1) {
		sections[existingIndex] = newSection;
	} else {
		sections.push(newSection);
	}
}

function syncDarkMode(isDark: boolean): void {
	document.documentElement.classList.toggle('cc--darkmode', isDark);
}

function waitForCSS(link: HTMLLinkElement | null): Promise<void> {
	if (!link) return Promise.resolve();
	if (link.sheet) {
		link.media = 'all';
		return Promise.resolve();
	}
	return new Promise((resolve) => {
		link.addEventListener(
			'load',
			() => {
				link.media = 'all';
				resolve();
			},
			{ once: true },
		);
		link.addEventListener('error', () => resolve(), { once: true });
	});
}

// vanilla-cookieconsent collects `script[data-category]` once in run(), so scripts that arrive with a swup
// navigation are activated here. Same approach as swup's scripts plugin and Turbo: recreate the script element.
// Head scripts are keyed like Turbo's head diff (swup re-adds them on every visit) and run once per session,
// scripts in swapped content run every time they appear.
const seenHeadScripts = new Set<string>();
const scriptKey = (el: HTMLScriptElement): string =>
	`${el.getAttribute('data-src') ?? ''}\n${el.textContent ?? ''}`;

function isAccepted(el: HTMLScriptElement): boolean {
	const category = el.getAttribute('data-category') ?? '';
	if (!category || category.startsWith('!') || !CookieConsent.validConsent()) return false;
	const service = el.dataset.service;
	return service ? CookieConsent.acceptedService(service, category) : CookieConsent.acceptedCategory(category);
}

function activatePending(): void {
	for (const el of document.querySelectorAll<HTMLScriptElement>('script[data-category]')) {
		const inHead = document.head.contains(el);
		if (inHead && seenHeadScripts.has(scriptKey(el))) continue;
		if (!isAccepted(el)) continue;
		if (inHead) seenHeadScripts.add(scriptKey(el));

		// Same rules as the library: data-type restores `type`, data-src becomes `src`
		const next = document.createElement('script');
		next.textContent = el.textContent;
		next.async = false; // keep execution order
		for (const { name, value } of Array.from(el.attributes)) {
			if (!['type', 'data-type', 'data-category', 'data-src'].includes(name)) next.setAttribute(name, value);
		}
		const type = el.getAttribute('data-type');
		const src = el.getAttribute('data-src');
		if (type) next.type = type;
		if (src) next.src = src;
		el.replaceWith(next);
	}
}

syncDarkMode(document.documentElement.getAttribute('data-theme') === 'dark');

if (hasSwitcher) {
	window.addEventListener('appearance-changed', (e: Event) => {
		syncDarkMode((e as CustomEvent<{ appearance: string }>).detail.appearance === 'dark');
	});
}

window.CookieConsent = CookieConsent;

delegateEvent('[data-cookie-settings]', 'click', () => CookieConsent.show(true));

let translation: Translation | undefined;
const translationPromise = fetch(translationURL, { priority: 'low' }).then(
	(r) => r.json() as Promise<Translation>,
);
const cssPromise = waitForCSS(document.getElementById('cc-css') as HTMLLinkElement | null);

void Promise.all([translationPromise, cssPromise]).then(([json]) => {
	translation = json;

	const generalSections = translation.preferencesModal.sections.filter((s) => !s.linkedCategory);
	const categorySections = enabledCategories
		.map((name) => translation!.preferencesModal.sections.find((s) => s.linkedCategory === name))
		.filter((s): s is Section => Boolean(s));

	translation.preferencesModal.sections = [...generalSections, ...categorySections];

	const config = {
		categories,
		language: {
			default: lang,
			autoDetect: 'document',
			translations: {
				[lang]: translation,
			},
		},
	};

	if (typeof userConfig === 'function') {
		userConfig({ addCategory });
	}

	// Scripts present now belong to the library, which activates them itself
	document.head
		.querySelectorAll<HTMLScriptElement>('script[data-category]')
		.forEach((el) => seenHeadScripts.add(scriptKey(el)));

	// The library activates its own scripts first and dispatches these events afterwards
	window.addEventListener('cc:onConsent', activatePending);
	window.addEventListener('cc:onChange', activatePending);
	swup.hooks.on('content:replace', activatePending);

	void CookieConsent.run(config);
});
