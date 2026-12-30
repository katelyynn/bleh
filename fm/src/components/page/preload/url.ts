export function createPreloadURL(href: string) {
	const url = new URL(href, window.location.href);

	if (url.origin != location.origin) return null;

	url.hash = '';
	url.searchParams.set('_pjax', '#content');

	return url.href;
}
