/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { createRef } from 'jsx-dom';
import { useSettings } from '@/page.tsx';
import { exclude } from '@/types/generic';
import { Icon, icons } from '@/components/shared/icon';

interface CheckboxProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	name?: string;
	className?: string;
	interact?: boolean;
	checked?: boolean;
	menu?: boolean;
}

export function Checkbox({
	ref,
	name,
	className,
	interact = true,
	checked = false,
	menu,
}: CheckboxProps) {
	const checkbox = createRef();
	const elem = createRef();

	function update() {
		const theme = useSettings.get('theme') as string;

		checkbox.current.checked = checked;
		elem.current.setAttribute('aria-checked', checked);
		elem.current.setAttribute(
			'data-theme',
			theme,
		);
		wrap.setAttribute(
			'data-theme',
			theme,
		);
	}

	const wrap = (
		<div
			class={[
				'checkbox-wrap',
				className && className,
				menu && 'menu-checkbox-wrap',
			]}
			ref={ref}
			{...exclude}
		>
			<input type='checkbox' name={name} ref={checkbox} {...exclude} />
			<button
				type='button'
				class={[
					'btn',
					'check-box',
					!interact && 'no-interact',
					menu && 'menu-checkbox',
				]}
				ref={elem}
				onClick={() => {
					if (!interact) {
						return;
					}

					checked = !checked;
					update();
				}}
				{...exclude}
			>
				<Icon name={icons.check_thick} />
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
