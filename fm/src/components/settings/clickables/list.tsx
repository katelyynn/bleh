/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans.ts';
import { Button } from '@/components/button/button.tsx';
import { Input } from '@/components/input/input.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { createRef, ReactNode } from 'jsx-dom';
import tippy from 'tippy.js';

interface ListProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	children: ReactNode;
}

export function List({ ref, children }: ListProps) {
	return (
		<div className={['setting-lists']} ref={ref}>
			{children}
		</div>
	);
}

export function EmptyListText() {
	return <p className='empty-list-text'>{tl(trans.empty_list)}</p>;
}

interface ListItemProps {
	icon?: string;
	host?: string;
	name: string;
	onMove?: (direction: 'left' | 'right') => void;
	onRemove?: () => void;
	canRemove?: boolean;
}

export function ListItem({
	icon,
	host,
	name,
	onRemove,
	canRemove = true,
}: ListItemProps) {
	const elem = (
		<div className={['setting-list-item', 'current']}>
			<div className='setting-list-item-info'>
				{(icon || host) && (
					<div className='setting-list-icon' data-host={host}>
						<Icon name={icon} />
					</div>
				)}
				{name}
			</div>
			{canRemove && (
				<Button
					chibi
					className='setting-list-item-btn'
					tooltip={tl(trans.remove)}
					onClick={onRemove}
				>
					<Icon name={icons.minus} />
					{tl(trans.remove)}
				</Button>
			)}
		</div>
	);

	return elem;
}

interface ListCandidateProps {
	icon?: string;
	host?: string;
	name: string;
	onAdd?: () => void;
}

export function ListCandidate({ icon, host, name, onAdd }: ListCandidateProps) {
	const elem = (
		<div className={['setting-list-item']}>
			<div className='setting-list-item-info'>
				{(icon || host) && (
					<div className='setting-list-icon' data-host={host}>
						<Icon name={icon} />
					</div>
				)}
				{name}
			</div>
			<Button
				chibi
				className='setting-list-item-btn'
				tooltip={tl(trans.add)}
				onClick={onAdd}
			>
				<Icon name={icons.plus} />
				{tl(trans.add)}
			</Button>
		</div>
	);

	return elem;
}

interface ListAddProps {
	onAdd?: (value: string) => void;
}

export function ListAdd({ onAdd }: ListAddProps) {
	const elem = (
		<button
			type='button'
			className={['btn', 'setting-list-item', 'current']}
		>
			<div className='setting-list-item-info'>
				<Icon name={icons.plus} />
				{tl(trans.add)}
			</div>
		</button>
	);

	const input = createRef();

	const modal = tippy(elem, {
		theme: 'window',
		content: (
			<Input
				ref={input}
				onSubmit={(val) => {
					modal.destroy();
					onAdd?.(val as string);
				}}
			/>
		),
		placement: 'bottom',
		interactive: true,
		interactiveBorder: 10,
		trigger: 'click',
		appendTo: document.body,

		onShow() {
			setTimeout(() => {
				input.current.focus();
			}, 0);
		},
	});

	return elem;
}
