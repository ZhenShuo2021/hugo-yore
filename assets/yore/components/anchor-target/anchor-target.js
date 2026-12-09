import delegateEvent from 'delegate-it';
import { registerRouteHook } from '../../core/js/route.js';

function mark(hash) {
	document.querySelector('[data-target]')?.removeAttribute('data-target');
	document.getElementById(decodeURIComponent(hash.slice(1)))?.setAttribute('data-target', '');
}

// All anchor links must be handled so that old markers can be cleared when navigating elsewhere.
delegateEvent('a[href^="#"]', 'click', (e) => mark(e.delegateTarget.hash));
registerRouteHook(() => mark(location.hash));
window.addEventListener('popstate', () => mark(location.hash));
