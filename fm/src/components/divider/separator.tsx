/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { exclude, WithChildren } from '@/types/generic';
import { cl } from '../jsx/class';
import {
	hideScreenSizeClasses,
	showScreenSizeClasses,
	shrinkScreenSizeClasses,
} from '../responsive/responsive';

export function Separator({
	hideBelow,
	shrinkBelow,
	showAbove,
	className,
}: WithChildren) {
	return (
		<div
			className={[
				'sep',
				cl(className),
				hideBelow && hideScreenSizeClasses[hideBelow],
				shrinkBelow && shrinkScreenSizeClasses[shrinkBelow],
				showAbove && showScreenSizeClasses[showAbove],
			]}
			{...exclude}
		/>
	);
}
