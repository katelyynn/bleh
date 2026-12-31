/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { useSettings } from '@/page';
import { addPreloadCache, getPreloadCache, PreloadCache } from './cache';
import { isPreloadCandidate } from './candidate';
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

/**
 * Enables preloading for links on hover
 */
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

		log('prefetching', 'preload', 'info', { url, cache });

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
			signal: controller.signal,
		})
			.then(async (res) => {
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

		if (!isPreloadCandidate(link)) return;

		const timer = setTimeout(() => {
			preload(link.href);
			hovers.delete(link);

			setTimeout(() => {
				if (!link.matches(':hover')) {
					const url = createPreloadURL(link.href);
					const processing = url && pending.get(url);

					processing?.controller.abort();
					log('cancelled due to leaving hover', 'preload', 'info', {
						link,
						url,
					});
				}
			}, 100);
		}, 40);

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

		const href = createPreloadURL(options.url);
		if (!href) return;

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
