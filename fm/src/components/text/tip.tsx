/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Icon, icons } from '@/components/shared/icon.tsx';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips.tsx';
import { exclude, WithChildren } from '@/types/generic.tsx';
import { createRef, ReactNode } from 'jsx-dom';

interface CardTipProps {
	ref?: ReturnType<typeof createRef<HTMLLabelElement>>;
	minWidth?: boolean;
	className?: string;
	center?: boolean;
	gap?: boolean;
	children: ReactNode;
}

export function CardTip({
	ref,
	minWidth,
	className,
	center,
	gap = true,
	children,
}: CardTipProps) {
	return (
		<label
			className={[
				'card-tip',
				gap && 'gap',
				center && 'center',
				className,
				minWidth && 'min-width',
			]}
			ref={ref}
		>
			{children}
		</label>
	);
}

export function InfoTip({ children }: WithChildren) {
	const elem = (
		<div className='info-tip' {...exclude}>
			<Icon name={icons.info} />
		</div>
	);

	hover_tooltip(elem, <Tooltip>{children}</Tooltip>);

	return elem;
}
