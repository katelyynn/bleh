import { log } from '@/build/log';
import { addPreloadCache, getPreloadCache } from './cache';
import { createPreloadHeaders } from './headers';
import { createPreloadURL } from './url';

// jquery is so strange
export function linkPreloader() {
	const $ = unsafeWindow.jQuery; // last.fms very own

	if (!$) {
		log('missing jQuery', 'preload', 'error');
		return;
	}

	if (!$.ajaxTransport) {
		log('missing ajaxTransport', 'preload', 'error');
		return;
	}

	const cache = new Map();
	const pending = new Map();

	function preload(href: string) {
		const url = createPreloadURL(href);
		if (!url) return;

		if (getPreloadCache(url, cache)) return;

		if (pending.has(url)) return;

		log('prefetching', 'preload', 'info', { url });

		const promise = fetch(url, {
			method: 'GET',
			credentials: 'same-origin',
			headers: {
				'X-PJAX': 'true',
				'X-PJAX-CONTAINER': '#content',
				'X-Requested-With': 'XMLHttpRequest',
				Accept: 'text/html, */*; q=0.01',
			},
		})
			.then(async (res) => {
				if (!res.ok) {
					throw new Error(`HTTP ${res.status}`);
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
					html,
					headers,
					cache,
				});
			})
			.catch((e) => {
				log(e, 'preload', 'error');

				throw e;
			})
			.finally(() => {
				pending.delete(url);
			});

		pending.set(url, { promise });
	}

	// TODO: type with jquery nonsense
	$('#content').on('mouseenter.bleh', 'a[href]', (event) => {
		const link = event.currentTarget;

		if (link.target && link.target != 'self') return;

		if (link.hasAttribute('download')) return;

		if (link.origin != location.origin) return;

		preload(link.href);
	});

	$.ajaxTransport('+*', (options) => {
		if (options.type != 'GET') return;
		if (!options.url.includes('_pjax=%23content')) return;

		const url = new URL(options.url, window.location.href);

		const href = url.href;

		const cached = getPreloadCache(href, cache);

		const processing = pending.get(href);

		if (!cached && !processing) return;

		if (cached) {
			log('hit cache', 'preload');
		} else {
			log('waiting for fetch', 'preload');
		}

		return {
			send: (headers, complete) => {
				if (cached) {
					complete(
						200,
						'success',
						{ text: cached.html },
						createPreloadHeaders(cached.headers),
					);

					return;
				}

				processing.promise.then(({ html, headers }) => {
					complete(
						200,
						'success',
						{ text: html },
						createPreloadHeaders(headers),
					);
				});
			},
			abort: () => {},
		};
	});
}
