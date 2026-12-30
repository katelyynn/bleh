/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { useSettings } from '@/page';
import { addPreloadCache, getPreloadCache, PreloadCache } from './cache';
import { createPreloadHeaders } from './headers';
import { createPreloadURL } from './url';

interface PendingPreload {
	promise: Promise<void>;
	controller: AbortController;
}

declare global {
	interface Window {
		jQuery: JQueryStatic;
	}

	const unsafeWindow: Window;
}

// jquery is so strange
export function linkPreloader() {
	const $ = unsafeWindow.jQuery as JQueryStatic; // last.fms very own

	if (!$) {
		log('missing jQuery', 'preload', 'error');
		return;
	}

	if (!$.ajaxTransport) {
		log('missing ajaxTransport', 'preload', 'error');
		return;
	}

	const cache: PreloadCache = new Map();
	const pending = new Map<string, PendingPreload>();
	const hovers = new WeakMap<HTMLAnchorElement, NodeJS.Timeout>();

	function preload(href: string) {
		if (!useSettings.get('preload')) return;

		const url = createPreloadURL(href);
		if (!url) return;

		if (getPreloadCache(url, cache)) return;

		if (pending.has(url)) return;

		log('prefetching', 'preload', 'info', { url });

		const controller = new AbortController();

		const promise = fetch(url, {
			method: 'GET',
			credentials: 'same-origin',
			headers: {
				'X-PJAX': 'true',
				'X-PJAX-CONTAINER': '#content',
				'X-Requested-With': 'XMLHttpRequest',
				Accept: 'text/html, */*; q=0.01',
			},
			priority: 'high',
		})
			.then(async (res) => {
				if (!res.ok) {
					return;
				}

				const type = res.headers.get('content-type') || '';

				if (!type.includes('text/html')) {
					throw new Error(`expected text/html not.. ${type}`);
				}

				const html = await res.text();

				const headers = {
					type,
					pjaxVersion: res.headers.get('X-PJAX-Version'),
				};

				addPreloadCache(url, html, headers, cache);

				log('finished', 'preload', 'info', {
					url,
					headers,
					cache,
				});
			})
			.catch((e) => {
				if (e instanceof Error && e.name == 'AbortError') return;

				log(e, 'preload', 'error');

				throw e;
			})
			.finally(() => {
				if (pending.get(url)?.controller != controller) return;

				pending.delete(url);
			});

		pending.set(url, { promise, controller });
	}

	$(document.body).on('mouseenter.bleh', 'a[href]', (event) => {
		const link = event.currentTarget as HTMLAnchorElement;

		if (link.target && link.target != '_self') return;

		if (
			link.hasAttribute('download') ||
			link.hasAttribute('data-no-preload') ||
			link.hasAttribute('data-partial-href')
		)
			return;

		if (link.origin != location.origin) return;

		const timer = setTimeout(() => {
			preload(link.href);
			hovers.delete(link);
		}, 45);

		hovers.set(link, timer);
	});

	$(document.body).on('mouseleave.bleh', 'a[href]', (event) => {
		const link = event.currentTarget as HTMLAnchorElement;
		const timer = hovers.get(link);

		if (timer != undefined) {
			clearTimeout(timer);
			hovers.delete(link);
		}
	});

	$.ajaxTransport('+*', (options) => {
		if (!useSettings.get('preload')) return;

		if (options.type != 'GET') return;
		if (!options.url.includes('_pjax=%23content')) return;

		const url = new URL(options.url, window.location.href);

		const href = url.href;

		const cached = getPreloadCache(href, cache);

		if (cached) {
			log('hit cache', 'preload');

			return {
				send: (_, complete) => {
					complete(
						200,
						'success',
						{ text: cached.html },
						createPreloadHeaders(cached.headers),
					);
				},
				abort: () => {},
			};
		}

		const processing = pending.get(href);

		if (processing) {
			log('took too long, aborting', 'preload');

			processing.controller.abort();
			pending.delete(href);
		}
	});
}
