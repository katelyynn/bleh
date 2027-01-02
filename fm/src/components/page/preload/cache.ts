/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export type PreloadCache = Map<
	string,
	{ html: string; headers: string; time: number }
>;

// TODO: type
export function getPreloadCache(url: string, cache: PreloadCache) {
	const entry = cache.get(url);

	if (!entry) return null;

	if (Date.now() - entry.time > 30_000) {
		cache.delete(url);
		return null;
	}

	cache.delete(url);
	// dont delete it in a loop
	cache.set(url, entry);

	return entry;
}

export function addPreloadCache(
	url: string,
	html: string,
	headers: any,
	cache: PreloadCache,
) {
	cache.set(url, {
		html,
		headers,
		time: Date.now(),
	});

	while (cache.size > 20) {
		const oldest = cache.keys().next().value;

		cache.delete(oldest);
	}
}
