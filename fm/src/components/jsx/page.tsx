/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { exclude } from '@/types/generic';
import { ClassNames } from 'jsx-dom';
import { cl } from './class';

type SectionProps = {
	className?: ClassNames;
	bleh?: boolean;
} & Omit<JSX.IntrinsicElements['section'], 'class' | 'className'>;

export function Section({ className, bleh, ...props }: SectionProps) {
	return (
		<section
			className={[bleh && 'bleh--panel', cl(className)]}
			{...props}
			{...exclude}
		/>
	);
}
