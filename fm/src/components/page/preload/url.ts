/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export function createPreloadURL(href: string) {
	const url = new URL(href, window.location.href);

	if (url.origin != location.origin) return null;

	url.hash = '';
	url.searchParams.set('_pjax', '#content');

	return url.href;
}
