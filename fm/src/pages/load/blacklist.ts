export function getBlacklistLevel(main: HTMLElement) {
	const blacklist_level = Number(
		main.getAttribute('data-page-resource-blacklist-level') ||
		'0',
	);

	return blacklist_level == 1;
}
