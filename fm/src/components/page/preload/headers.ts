/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export function createPreloadHeaders(headers = {}) {
	let result = '';

	if (headers.contentType) {
		result += `Content-Type: ${headers.contentType}\r\n`;
	}

	if (headers.pjaxVersion) {
		result += `X-PJAX-Version: ${headers.pjaxVersion}\r\n`;
	}

	return result;
}
