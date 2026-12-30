/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Icon } from '@/components/shared/icon.tsx';
import { ReactNode } from 'jsx-dom';
import { Div } from '../jsx/elements';

interface CtaProps {
	icon?: string;
	label?: ReactNode;
	className?: string;
	colourful?: boolean;
	first?: boolean;
	children?: ReactNode;
}

export function Cta({
	icon,
	label,
	className,
	colourful,
	first,
	children,
}: CtaProps) {
	if (label) {
		return (
			<section
				class={[
					'cta',
					colourful && 'colourful',
					className,
					first && 'first priority',
					'new-cta',
				]}
			>
				{icon && (
					<Div class='cta-icon'>
						<Icon name={icon} />
					</Div>
				)}
				<Div class='cta-content'>
					<label class='cta-label'>
						<strong>{label}</strong>
					</label>
					<div class='cta-actions'>{children}</div>
				</Div>
			</section>
		);
	}

	return (
		<section class={['cta', colourful && 'colourful', className]}>
			<strong>{children}</strong>
		</section>
	);
}
