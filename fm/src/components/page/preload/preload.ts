import { log } from '@/build/log';
import { addPreloadCache, getPreloadCache } from './cache';
import { createPreloadURL } from './url';

// jquery is so strange
export function linkPreloader() {
	const $ = window.jQuery; // last.fms very own

	const MAX = 20;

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

	$('#content').on('mouseenter.bleh', 'a[href]', () => {
		if (this.target && this.target != 'self') return;

		if (this.hasAttribute('download')) return;

		if (this.origin != location.origin) return;

		preload(this.href);
	});
}
