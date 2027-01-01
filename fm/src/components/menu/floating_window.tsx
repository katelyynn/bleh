/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Icon } from '@/components/shared/icon.tsx';
import { Tooltip } from '@/components/shared/tooltips.tsx';
import { exclude, WithChildren } from '@/types/generic.tsx';
import { createRef, ReactNode } from 'jsx-dom';

export function FloatingWindow({ children }: WithChildren) {
	return <Tooltip theme='window'>{children}</Tooltip>;
}

interface FloatingWindowHeaderProps {
	icon: string;
	name: ReactNode;
}

export function FloatingWindowHeader({
	icon,
	name,
}: FloatingWindowHeaderProps) {
	return (
		<div className='window-header' {...exclude}>
			<Icon name={icon} identifier='window_header' />
			<div className='window-title' {...exclude}>
				{name}
			</div>
		</div>
	);
}

interface FloatingWindowContentsProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	className?: string;
	children?: ReactNode;
}

export function FloatingWindowContents({
	ref,
	className,
	children,
}: FloatingWindowContentsProps) {
	return (
		<div
			className={['window-content', className && className]}
			ref={ref}
			{...exclude}
		>
			{children}
		</div>
	);
}
