/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { exclude } from '@/types/generic';
import { ReactNode } from 'jsx-dom';
import { colourful } from '../shared/theme';

interface SubTextProps {
	className?: string;
	flex?: boolean;
	spaceBelow?: boolean;
	spaceBetween?: boolean;
	smallHeader?: boolean;
	children: ReactNode;
}

export function SubText({
	className,
	flex,
	spaceBelow,
	spaceBetween,
	smallHeader,
	children,
}: SubTextProps) {
	const elem = (
		<label
			className={[
				'sub-text',
				className,
				flex && 'flex',
				spaceBelow && 'space-below',
				spaceBetween && 'space-between',
				smallHeader && 'music-small-header',
			]}
			{...exclude}
		>
			{children}
		</label>
	);

	colourful(elem);

	return elem;
}
