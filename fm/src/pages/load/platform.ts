/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export function detectPlatform() {
	const platform =
		navigator.userAgentData?.platform || navigator.platform || '';
	const ua = navigator.userAgent || '';

	if (/^Win/i.test(platform)) {
		return 'win32';
	} else if (/^Mac/i.test(platform)) {
		return 'darwin';
	} else if (/iP(hone|ad|od)/i.test(ua)) {
		return 'ios';
	} else if (/Android/i.test(ua)) {
		return 'android';
	} else if (/^Linux/i.test(platform) || /Linux/i.test(ua)) {
		return 'linux';
	} else {
		return 'other';
	}
}
