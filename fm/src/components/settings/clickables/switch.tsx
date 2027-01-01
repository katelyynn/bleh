/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans.ts';
import { useSettings } from '@/page.tsx';
import { exclude } from '@/types/generic';
import { createRef } from 'jsx-dom';

interface SwitchProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	name?: string;
	className?: string;
	menu?: boolean;
	interact?: boolean;
	checked?: boolean;
}

export function Switch({
	ref,
	name,
	className,
	menu,
	interact = true,
	checked = false,
}: SwitchProps) {
	const checkbox = createRef();
	const elem = createRef();
	const label = createRef();

	function update() {
		checkbox.current.checked = checked;
		elem.current.setAttribute('aria-checked', checked);
		elem.current.setAttribute(
			'data-theme',
			useSettings.get('theme') as string,
		);
		label.current.replaceChildren(checked ? tl(trans.on) : tl(trans.off));
	}

	const wrap = (
		<div
			className={[
				'toggle-wrap',
				className && className,
				menu && 'menu-switch-wrap',
			]}
			ref={ref}
			{...exclude}
		>
			<input type='checkbox' name={name} ref={checkbox} />
			<button
				type='button'
				className={[
					'btn',
					'toggle',
					'colourful',
					menu && 'menu-switch',
					!interact && 'no-interact',
				]}
				ref={elem}
				onClick={() => {
					if (!interact) return;

					checked = !checked;
					update();
				}}
				{...exclude}
			>
				<div className='dot' {...exclude} />
				<label className='switch-label' ref={label} {...exclude} />
			</button>
		</div>
	);

	update();

	Object.defineProperty(wrap, 'checked', {
		get() {
			return checked;
		},
		set(val: boolean) {
			checked = val;
			update();
		},
	});

	useSettings.on('theme', update);

	return wrap;
}
