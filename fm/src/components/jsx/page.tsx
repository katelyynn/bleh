/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { exclude } from '@/types/generic';

type SectionProps = {
	class?: string;
	bleh?: boolean;
} & Omit<JSX.IntrinsicElements['section'], 'class' | 'className'>;

export function Section({ class: className, bleh, ...props }: SectionProps) {
	return (
		<section
			className={[bleh && 'bleh--panel', className]}
			{...props}
			{...exclude}
		/>
	);
}
