/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { exclude } from '@/types/generic';
import { ReactNode } from 'jsx-dom';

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
	flex = true,
	spaceBelow,
	spaceBetween,
	smallHeader,
	children,
}: SubTextProps) {
	return (
		<label
			class={[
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
}
