function init() {
	const header = document.getElementById('site-header');
	const right = header?.querySelector('.header-right');
	if (!right) return;

	// Same as Tailwind's md. Below it the collapsed menu is always used, so nothing needs measuring
	const md = matchMedia('(min-width: 48rem)');
	let lastWidth = 0;

	// Desktop is the default. Menu items, translations and text size vary, so above md the row is measured
	// and only collapsed (is-collapsed) when it overflows
	function measure() {
		lastWidth = header.clientWidth;
		header.classList.remove('is-collapsed');
		if (!md.matches) return;

		// Kept until the next frame so the final class change doesn't start transitions
		header.classList.add('is-switching');
		// Natural widths only show when nothing may shrink (is-measuring)
		header.classList.add('is-measuring');
		// Unlike scrollWidth, offsets don't count the trailing -m-2 buttons' overhang as overflow
		const limit = header.clientWidth - parseFloat(getComputedStyle(header).paddingRight);
		const fits = right.offsetLeft + right.offsetWidth <= limit + 1;
		header.classList.remove('is-measuring');
		header.classList.toggle('is-collapsed', !fits);
		requestAnimationFrame(() => header.classList.remove('is-switching'));
		// The modal dialog would stay open once its toggle is hidden
		if (fits) document.getElementById('mobile-menu-overlay')?.close();
	}

	// While collapsed, remeasure only when the header grows, so shrinking never flips to inline and back
	new ResizeObserver(() => {
		if (!header.classList.contains('is-collapsed') || header.clientWidth > lastWidth) measure();
	}).observe(header);

	// swup swaps the slots and header-left on navigation, which changes the row width without resizing the header
	new MutationObserver(measure).observe(header, { childList: true, subtree: true });

	document.fonts?.addEventListener('loadingdone', measure);
	measure();
}

init();
