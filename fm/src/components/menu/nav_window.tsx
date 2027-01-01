/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Icon } from '@/components/shared/icon.tsx';
import { Tooltip } from '@/components/shared/tooltips.tsx';
import { exclude, WithChildren } from '@/types/generic.tsx';
import { createRef, ReactNode } from 'jsx-dom';

export function NavWindow({ children }: WithChildren) {
	return <Tooltip theme='nav-window'>{children}</Tooltip>;
}

interface NavWindowHeaderProps {
	icon: string;
	name: ReactNode;
}

export function NavWindowHeader({ icon, name }: NavWindowHeaderProps) {
	return (
		<div className='window-header' {...exclude}>
			<Icon name={icon} identifier='window_header' />
			<div className='window-title' {...exclude}>
				{name}
			</div>
		</div>
	);
}

interface NavWindowContentsProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	className?: string;
	children: ReactNode;
}

export function NavWindowContents({
	ref,
	className,
	children,
}: NavWindowContentsProps) {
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
