/**
 * Decides if a link anchor should support preload on hover
 */
export function isPreloadCandidate(link: HTMLAnchorElement) {
	if (link.target && link.target != '_self') return false;

	if (
		link.hasAttribute('download') ||
		link.hasAttribute('data-no-preload') ||
		link.hasAttribute('data-partial-href')
	)
		return false;

	if (link.origin != location.origin) return false;

	return true;
}
