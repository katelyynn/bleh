/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page } from '@/build/page';

export function onBodyInput(e: KeyboardEvent) {
	if (page.state.newsOpen) {
		if (e.code == 'ArrowLeft') {
			e.preventDefault();
			page.state.newsPrev();
		} else if (e.code == 'ArrowRight') {
			e.preventDefault();
			page.state.newsNext();
		}
	}
}
