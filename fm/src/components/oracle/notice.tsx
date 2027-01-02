/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans.ts';
import { Cta } from '@/components/cta/cta.tsx';
import { oracle_debug } from '@/components/music/oracle.tsx';
import { icons } from '@/components/shared/icon.tsx';
import { SeeMore } from '@/components/text/see_more.tsx';

export function OracleNotice() {
	return (
		<Cta
			className='oracle'
			colourful
			icon={icons.oracle}
			label={tl(trans.oracle_notice)}
		>
			<SeeMore
				className='oracle-button'
				iconPlacement='left'
				icon={icons.debug}
				onClick={oracle_debug}
			>
				{tl(trans.debug)}
			</SeeMore>
			<SeeMore
				className='oracle-button'
				href='https://bleh.yuzu.pet/issues'
				external
			>
				{tl(trans.send_feedback)}
			</SeeMore>
		</Cta>
	);
}
