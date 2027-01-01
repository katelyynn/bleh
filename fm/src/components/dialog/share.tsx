/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log.ts';
import { copy } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { dialog } from '@/components/dialog/dialog';
import { notify } from '@/components/dialog/notify';
import { icons } from '@/components/shared/icon.tsx';
import { html } from 'lighterhtml';

export function share(url) {
	let is_url = false;
	let share_object = {
		text: url,
	};

	let scheme;
	let hostname;
	let path;

	try {
		const link = new URL(url);
		is_url = true;

		share_object = {
			url,
		};

		scheme = link.protocol;
		hostname = link.hostname;
		path = link.pathname + link.search + link.hash;
	} catch (e) {}

	let input;
	dialog({
		id: 'share',
		title: tl(trans.share),
		body: html.node`
            ${
				is_url
					? html.node`
                <div class="external-warn-input">
                    <span class="scheme">
                        ${scheme}//
                    </span>
                    ${
						hostname
							? html.node`
                    <span class="hostname">
                        ${hostname}
                    </span>
                    `
							: html.node`
                    <span class="hostname">
                        ${path}
                    </span>
                    `
					}
                    ${
						path != '/' && hostname
							? html.node`
                    <span class="path">
                        ${path}
                    </span>
                    `
							: ''
					}
                </div>
            `
					: html.node`
                <div class="external-warn-input">
                    <span class="hostname">
                        ${url}
                    </span>
                </div>
            `
			}
            <div class="modal-footer center">
                <button class="btn primary icon fill-btn" data-type="share" onclick=${() =>
					navigator && navigator.share
						? navigator.share(share_object)
						: log('share failed', 'share', 'error')}>
                    ${tl(trans.share_via_device)}
                </button>
                <button class="btn primary icon copy" onclick=${() => {
					copy(url);
				}}
                >${tl(is_url ? trans.copy_link : trans.copy_text)}</button>
            </div>
        `,
	});
}

export function download(url: string, filename?: string) {
	log(`downloading ${filename}`, 'download');

	const link = (<a href={url} download={filename} />) as HTMLAnchorElement;

	link.click();
	notify({
		id: 'downloaded',
		title: tl(trans.downloaded),
		body: filename,
		icon: icons.download,
	});
}
