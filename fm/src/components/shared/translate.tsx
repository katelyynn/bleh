/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans.ts';
import { Icon, icons } from '@/components/shared/icon.tsx';

interface TranslatedHeaderProps {
	from: string;
}

export function TranslatedHeader({ from }: TranslatedHeaderProps) {
	return (
		<div className='translated-notice'>
			<Icon name={icons.translate} className='translated-notice-icon' />
			<p className='translated-notice-text'>
				{tl(trans.translated_from_value, { v: from })}
			</p>
		</div>
	);
}
