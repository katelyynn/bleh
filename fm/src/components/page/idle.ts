/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export function onIdle(callback: () => void) {
	if (typeof requestIdleCallback == 'function') {
		return requestIdleCallback(callback);
	}

	return setTimeout(callback, 100);
}
