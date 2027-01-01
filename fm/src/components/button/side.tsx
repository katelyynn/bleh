/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { useSettings } from '@/page.tsx';
import { exclude, WithChildren } from '@/types/generic.tsx';
import { ReactNode } from 'jsx-dom';

interface SideActionsProps {
	inset?: boolean;
	children?: ReactNode;
}

export function SideActions({ inset = true, children }: SideActionsProps) {
	const elem = (
		<section
			className={['side-actions', !inset && 'no-inset']}
			{...exclude}
		>
			{children}
		</section>
	);

	function update() {
		elem.setAttribute('data-theme', useSettings.get('theme') as string);
	}

	update();
	useSettings.on('theme', update);

	return elem;
}

interface SideActionProps {
	type?: string;
	href?: string;
	onClick?: () => void;
	disabled?: boolean;
	children: ReactNode;
}

export function SideAction({
	type,
	href,
	onClick,
	disabled,
	children,
}: SideActionProps) {
	const classes = ['btn', 'side-action', type && 'icon-mask'];

	if (href) {
		return (
			<a
				type='button'
				class={classes}
				data-type={type}
				href={href}
				onClick={onClick}
				disabled={disabled}
				{...exclude}
			>
				{children}
			</a>
		);
	}

	return (
		<button
			type='button'
			class={classes}
			data-type={type}
			onClick={onClick}
			disabled={disabled}
			{...exclude}
		>
			{children}
		</button>
	);
}

export function SideActionLabel({ children }: WithChildren) {
	return (
		<label className='side-action-label' {...exclude}>
			{children}
		</label>
	);
}

export function SideActionContent({ children }: WithChildren) {
	return (
		<p className='side-action-content' {...exclude}>
			{children}
		</p>
	);
}
