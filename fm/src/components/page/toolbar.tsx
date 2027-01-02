/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { useSettings } from '@/page';
import { exclude, WithChildren } from '@/types/generic';
import { ff } from '../settings/sku';

export function PageToolbar({ children }: WithChildren) {
	const elem = (
		<div
			className='toolbar'
			data-lacrimosa={ff('lacrimosa')}
			data-roxy={ff('roxy')}
			{...exclude}
		>
			{children}
		</div>
	);

	function update() {
		elem.setAttribute('data-theme', useSettings.get('theme') as string);
	}

	update();
	useSettings.on('theme', update);

	return elem;
}
