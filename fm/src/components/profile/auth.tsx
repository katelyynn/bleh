/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { auth } from '@/build/page';
import { colourFromImage } from '../page/colour';
import { onIdle } from '../page/idle';
import { avatar } from '../shared/avatar';

export function register_auth() {
	const handler = document.body.querySelector(
		'.site-auth.hidden-xs > .auth-link',
	);
	if (handler) {
		log('found handler', 'auth', 'info', { handler });

		const image = handler.querySelector(
			':scope > .auth-avatar-desktop',
		) as HTMLImageElement;
		if (!image) {
			log('no image found', 'auth', 'error', { handler });
			return;
		}

		const previous_avatar = auth.avatar;

		log('found image', 'auth', 'info', { image });

		auth.name = image.alt;
		auth.avatar = image.src;
		log(
			`registered avatar as ${auth.avatar}, name as ${auth.name}`,
			'auth',
			'info',
			{ previous_avatar, handler },
		);

		if (auth.avatar != previous_avatar) {
			image.onload = async () => {
				onIdle(async () => {
					const { hue, sat, lit } = await colourFromImage(
						(
							<img
								src={avatar(image.src, 'avatar300s')}
								crossOrigin='anonymous'
							/>
						) as HTMLImageElement,
					);

					auth.sets.hue = hue;
					auth.sets.sat = sat;
					auth.sets.lit = lit;
				});
			};
		}

		return;
	}

	log('no handler found', 'auth', 'error');
}
