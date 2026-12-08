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
import { Switch } from '@/components/settings/clickables/switch.tsx';
import { SettingIcon } from '@/components/settings/provider/icon.tsx';
import { useSettings } from '@/page.tsx';
import { Checkbox } from '@/components/settings/clickables/checkbox.tsx';
import { Button } from '@/components/button/button';

interface MenuSwitchProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	id?: string;
	value?: boolean;
	bind?: string;
	icon?: string;
	name?: ReactNode;
	body?: ReactNode;
	sub?: ReactNode;
	onChange?: (val: boolean) => void;
	disabled?: boolean;
	onMouseEnter?: () => void;
	onMouseLeave?: () => void;
	new_release?: boolean;
}

type MenuSwitchElement = HTMLDivElement & {
	update: () => void;
	value: boolean;
};

export function MenuSwitch({
	ref,
	id,
	value = false,
	bind,
	icon,
	name,
	body,
	sub,
	onChange,
	disabled,
	onMouseEnter,
	onMouseLeave,
	new_release,
}: MenuSwitchProps) {
	if (bind) value = useSettings.get(bind) as boolean;
	const checkbox = createRef();

	const uuid = crypto.randomUUID();

	if (bind) {
		useSettings.on(bind, (val, id) => {
			if (id == uuid) return;

			set(val as boolean, true);
		});
	}

	const store = get_from_store(bind);

	if (store) {
		if (!icon) icon = store.icon;

		if (store.incompatible) {
			Object.entries(store.incompatible).forEach(([key]) => {
				useSettings.on(key, () => {
					update();
				});
			});
		}

		if (store.new_release) new_release = store.new_release;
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
				{useSettings.get('theme') == 'yuzu' && (
					<Checkbox
						className='setting-inner'
						menu
						checked={value}
						ref={checkbox}
					/>
				)}
				<SettingLabel
					name={name}
					body={body}
					sub={sub}
					icon={icon}
					store={store}
					new_release={new_release}
					menu
				/>
				{useSettings.get('theme') != 'yuzu' && (
					<Switch
						className='setting-inner'
						name={id}
						menu
						checked={value}
						ref={checkbox}
					/>
				)}
			</>,
		);
	}

	const elem = (
		<Button
			className='menu-setting'
			menu
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
			onClick={() => {
				if (disabled) return;

				set(!value);
			}}
			ref={ref}
		/>
	) as MenuSwitchElement;

	update();
	useSettings.on('theme', update);

	function set(val: boolean, received = false) {
		if (value == val) return;

		value = val;
		checkbox.current.checked = val;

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
	});

	elem.update = update;

	return elem;
}
