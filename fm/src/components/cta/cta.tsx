/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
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
				className={[
					'cta',
					colourful && 'colourful',
					className,
					first && 'first priority',
					'new-cta',
				]}
			>
				{icon && (
					<Div className='cta-icon'>
						<Icon name={icon} />
					</Div>
				)}
				<Div className='cta-content'>
					<label className='cta-label'>
						<strong>{label}</strong>
					</label>
					<div className='cta-actions'>{children}</div>
				</Div>
			</section>
		);
	}

	return (
		<section className={['cta', colourful && 'colourful', className]}>
			<strong>{children}</strong>
		</section>
	);
}
