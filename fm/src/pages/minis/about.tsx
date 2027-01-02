/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans';
import { Section } from '@/components/jsx/page';
import { Icon } from '@/components/shared/icon';
import { Mini } from '../home/minis';

interface MiniAboutProps {
	id: string;
	mini: Mini;
}

export function MiniAbout({ id, mini }: MiniAboutProps) {
	return (
		<Section className='bleh-about'>
			<Icon data-type={id} className='bleh-about-icon mini-about-icon' />
			<p className='bleh-about-name'>{mini.name}</p>
			<p className='bleh-about-version'>
				{tl(trans.by_user, { u: mini.by.join(',') })}
			</p>
		</Section>
	);
}
