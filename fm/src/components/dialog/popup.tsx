/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { page } from '@/build/page';
import { tl, trans, translation_fallback } from '@/build/trans';
import { Tooltip, TooltipInstance } from '@/components/shared/tooltips.tsx';
import { SeeMore } from '@/components/text/see_more.tsx';
import { useSettings } from '@/page.tsx';
import { Placement } from '@floating-ui/dom';
import { ReactNode } from 'jsx-dom';
import { Div } from '../jsx/elements';
import { onIdle } from '../page/idle';
import { notify } from './notify';

interface PopupDetails {
	name: ReactNode;
	body: ReactNode;
}

interface Popup {
	key: string;
	host: HTMLElement;
	prefer?: Placement;
	visible?: boolean;
	details?: PopupDetails;
}

type PopupQueue = Popup[];

export let popup_queue: PopupQueue = [];

export function queue_popup(
	key: string,
	host: HTMLElement,
	prefer: Placement = 'top',
	details?: PopupDetails,
) {
	if (!host || !host.isConnected || page.type == 'bleh_setup') {
		log(
			`skipped adding ${key} as the host is not accessible (probably intentional)`,
			'popup',
			'info',
			{ key, host },
		);
		return;
	}

	if ((useSettings.get('popups_seen') as string[]).includes(key)) {
		log(
			`skipped adding ${key} as popup has previously been dismissed`,
			'popup',
			'info',
			{ key, host },
		);
		return;
	}

	popup_queue.push({ key, host, prefer, details });

	onIdle(() => {
		check_queue();
	});
}

export function clear_popup_queue() {
	popup_queue = [];
}

function check_queue() {
	const first = popup_queue[0];
	if (!first) return;

	if (first.visible) return;

	popup(first);
}

function popup(instance: Popup) {
	const key = instance.key;
	const host = instance.host;
	const prefer = instance.prefer;
	const details = instance.details;

	const title = details?.name ?? tl(trans[`popup_${key}`]?.title);
	const body = details?.body ?? tl(trans[`popup_${key}`]?.body);

	if ([title, body].includes(translation_fallback)) {
		log(`popup_${key} not found in translations`, 'popup', 'error', {
			title,
			body,
			key,
			host,
		});

		notify({
			id: 'popup_not_found',
			title: tl(trans.value_failed_to_load, { v: `${key} (popup)` }),
			body: `Missing title and/or body for translation key popup_${key}`,
			type: 'error',
		});
		popup_queue = popup_queue.filter((i) => i.key != key);
		check_queue();

		return;
	}

	log(`registered for ${key}`, 'popup', 'info', { title, body, key, host });

	instance.visible = true;

	const elem = (
		<Tooltip theme='popup'>
			<Div className='popup-content'>
				<small className='popup-sub'>{tl(trans.tip)}</small>
				<strong className='popup-title'>{title}</strong>
				<p className='popup-body'>{body}</p>
			</Div>
			<Div className='popup-action'>
				<SeeMore
					onClick={() => {
						popup_queue = popup_queue.filter((i) => i.key != key);
						useSettings.append('popups_seen', key);

						tooltip.hide();
						check_queue();
					}}
				>
					{tl(trans.got_it)}
				</SeeMore>
			</Div>
		</Tooltip>
	);

	const tooltip = new TooltipInstance(host, elem, {
		placement: prefer,
	});

	tooltip.show();

	//host.scrollIntoView({
	//	block: 'center',
	//});
}
