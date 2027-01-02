/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Tooltip } from '@/components/shared/tooltips.tsx';
import { exclude, WithChildren } from '@/types/generic.tsx';
import { Separator } from '../divider/separator';

export function MenuContents({ children }: WithChildren) {
	return <Tooltip theme='context-menu'>{children}</Tooltip>;
}

export function MenuLabel({ children }: WithChildren) {
	return (
		<label className='menu-label' {...exclude}>
			{children}
		</label>
	);
}

export function MenuSeparator({
	hideBelow,
	shrinkBelow,
	showAbove,
}: WithChildren) {
	return (
		<Separator
			className='menu-separator'
			hideBelow={hideBelow}
			shrinkBelow={shrinkBelow}
			showAbove={showAbove}
		/>
	);
}
