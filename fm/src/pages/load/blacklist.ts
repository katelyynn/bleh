/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export function getBlacklistLevel(main: HTMLElement) {
	const blacklist_level = Number(
		main.getAttribute('data-page-resource-blacklist-level') || '0',
	);

	return blacklist_level == 1;
}
