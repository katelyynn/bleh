/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { createRef, ReactNode } from 'jsx-dom';
import {
	get_from_store,
	is_incompatible,
	SettingIncompatibleWith,
	SettingLabel,
} from '@/components/settings/provider/main.tsx';
import { settings } from '@/build/config.ts';
import { Range } from '@/components/range/range.tsx';
import { useSettings } from '@/page.tsx';
import { Button } from '@/components/button/button';

interface MenuRangeProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	id?: string;
	bind?: string;
	icon?: string;
	name?: ReactNode;
	body?: ReactNode;
	showLabel?: boolean;
	value?: number;
	defaultValue?: number;
	suffix?: string;
	min?: number;
	max?: number;
	step?: number;
	onChange?: (val: number) => void;
	disabled?: boolean;
	onMouseEnter?: () => void;
	onMouseLeave?: () => void;
}

type MenuRangeElement = HTMLDivElement & {
	update: () => void;
	value: number;
};

export function MenuRange({
	ref,
	id,
	bind,
	icon,
	name,
	body,
	showLabel = true,
	value = 0,
	defaultValue = 0,
	suffix,
	min = 0,
	max = 1,
	step = 0.1,
	onChange,
	disabled,
	onMouseEnter,
	onMouseLeave,
}: MenuRangeProps) {
	if (bind) value = settings[bind] as number;

	const uuid = crypto.randomUUID();

	if (bind) {
		useSettings.on(bind, (val, id) => {
			if (id == uuid) return;

			set(val as number, true);
			update();
		});
	}

	const range = createRef();
	const reset = createRef();

	const store = get_from_store(bind);

	if (store) {
		if (!icon) icon = store.icon;
		if (store.min) min = store.min;
		if (store.max) max = store.max;
		if (store.step) step = store.step;
		if (store.suffix) suffix = store.suffix;
		if (store.default) defaultValue = store.default as number;

		if (store.incompatible) {
			Object.entries(store.incompatible).forEach(([key]) => {
				useSettings.on(key, () => {
					update();
				});
			});
		}
	}

	function update() {
		disabled = false;

		let incompatible = false;
		let incompatible_list: Record<string, boolean> = {};
		let incompatible_strings: string[] = [];

		if (store) {
			({
				incompatible,
				list: incompatible_list,
				list_strings: incompatible_strings,
			} = is_incompatible(
				store,
			));
		}

		if (incompatible) {
			disabled = true;
		}

		if (disabled) {
			elem.setAttribute('disabled', 'true');
		} else {
			elem.removeAttribute('disabled');
		}

		elem.replaceChildren(
			<>
				{showLabel && (
					<SettingLabel
						name={name}
						body={body}
						icon={icon}
						store={store}
						ref={reset}
						menu
					/>
				)}
				<Range
					className='setting-inner'
					id={bind || id}
					value={value}
					min={min}
					max={max}
					step={step}
					suffix={suffix}
					onInput={set}
					menu
					ref={range}
				/>
			</>,
		);
	}

	const elem = (
		<Button
			className='menu-setting has-range'
			menu
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
			ref={ref}
		/>
	) as MenuRangeElement;

	update();

	function set(val: number, received = false) {
		if (value == val) return;

		value = val;

		reset.current.value = val;

		if (bind) {
			if (!received) useSettings.set(bind, val, uuid);
		} else {
			if (onChange) onChange(val);
		}

		if (onMouseEnter) onMouseEnter();
	}

	Object.defineProperty(elem, 'value', {
		get() {
			return value;
		},
		set(val: number) {
			value = val;
			update();
		},
	});

	elem.update = update;

	return elem;
}
