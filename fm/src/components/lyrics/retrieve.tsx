/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { download_with_progress, sanitise } from '@/build/tools';
import { name_includes } from '../music/lotus';

export interface LrcLibResponse {
	id: number;
	name: string;
	trackName: string;
	artistName: string;
	albumName: string;
	duration: number;
	instrumental: boolean;
	hasWordSync: boolean;
	plainLyrics: string;
	syncedLyrics: string;
	lyricsfile: string;
}

export async function getLyrics(
	name: string,
	artist: string,
): Promise<LrcLibResponse> {
	// remove tags
	const formatted = name_includes(name, artist);

	const url = `https://lrclib.net/api/get?artist_name=${sanitise(artist, '+').replaceAll('%252B', '%25')}&track_name=${sanitise(formatted.song_title, '+').replaceAll('%252B', '%25')}`;

	try {
		const res = await download_with_progress(url, 'text');

		return JSON.parse(res.responseText);
	} catch (e) {
		console.error(e);
		throw e;
	}
}
