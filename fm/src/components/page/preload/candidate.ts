/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Decides if a link anchor should support preload on hover
 */
export function isPreloadCandidate(link: HTMLAnchorElement) {
	if (link.target && link.target != '_self') return false;

	if (
		link.hasAttribute('download') ||
		link.hasAttribute('data-no-preload') ||
		link.hasAttribute('data-partial-href') ||
		link.hasAttribute('data-date-picker-button') ||
		link.hasAttribute('data-open-modal') ||
		link.hasAttribute('data-dropdown-layout-at') ||
		link.hasAttribute('data-playback-id')
	)
		return false;

	if (link.origin != location.origin) return false;

	return true;
}
