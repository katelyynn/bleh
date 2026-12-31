/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { exclude } from '@/types/generic';
import { ReactNode } from 'jsx-dom';

interface SubTextProps {
	className?: string;
	spaceBelow?: boolean;
	smallHeader?: boolean;
	children: ReactNode;
}

export function SubText({
	className,
	spaceBelow,
	smallHeader,
	children,
}: SubTextProps) {
	return (
		<label
			class={[
				'sub-text',
				className,
				spaceBelow && 'space-below',
				smallHeader && 'music-small-header',
			]}
			{...exclude}
		>
			{children}
		</label>
	);
}
