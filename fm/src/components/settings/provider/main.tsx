/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import {
	setting_instance,
	setting_value,
	settings_store,
} from '@/build/config.ts';
import { tl, trans } from '@/build/trans.ts';
import { SettingReset } from '@/components/settings/provider/reset.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { NewIndicator } from '@/components/shared/indicator.tsx';
import { useSettings } from '@/page.tsx';
import { exclude } from '@/types/generic';
import { createRef, ReactNode } from 'jsx-dom';
import { SettingIcon } from './icon';

interface SettingLabelProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	icon?: string;
	name?: ReactNode;
	body?: ReactNode;
	children?: ReactNode;
	sub?: ReactNode;
	store?: setting_instance;
	value?: setting_value;
	setValue?: (val: setting_value) => void;
	defaultValue?: setting_value;
	menu?: boolean;
	new_release?: boolean;
	sponsorOnly?: boolean;
}

export function SettingLabel({
	ref,
	icon,
	name,
	body,
	children,
	sub,
	store,
	value,
	setValue,
	defaultValue,
	menu,
	new_release,
	sponsorOnly,
}: SettingLabelProps) {
	const reset = createRef();

	if (store) {
		if (store.title) name = tl(store.title);
		if (store.body) body = tl(store.body);
	}

	if (!name) {
		return (
			<div className={['heading', 'setting-inner']} {...exclude}>
				<div className='alert alert-error no-margin'>No name provided</div>
			</div>
		);
	}

	let label = (
		<div className={['heading', 'setting-inner']} ref={ref} {...exclude}>
			<h5 className='setting-name' {...exclude}>
				{name}
				{new_release && <NewIndicator />}
				{sponsorOnly && (
					<label
						className={['new-badge', 'colourful', 'sponsor-related']}
						{...exclude}
					>
						{tl(trans.sponsors_only)}
					</label>
				)}
				{value != undefined &&
					setValue != undefined &&
					defaultValue != undefined && (
						<SettingReset
							value={value}
							setValue={setValue}
							defaultValue={defaultValue}
							ref={reset}
						/>
					)}
			</h5>
			{body && (
				<p className='setting-body' {...exclude}>
					{body}
				</p>
			)}
			{sub && (
				<p className='setting-sub' {...exclude}>
					{sub}
				</p>
			)}
			{children}
		</div>
	);

	Object.defineProperty(label, 'value', {
		set(val: setting_value) {
			if (reset.current) reset.current.value = val;
		},
	});

	if (menu) {
		label = (
			<span className='menu-item-body' ref={ref} {...exclude}>
				<strong className='menu-item-head' {...exclude}>
					{icon && <SettingIcon name={icon} />}
					{name}
				</strong>
			</span>
		);

		return label;
	}

	return (
		<>
			{icon && <SettingIcon name={icon} />}
			{label}
		</>
	);
}

export function get_from_store(id?: string) {
	if (!id) return undefined;

	return settings_store[id];
}

export function is_incompatible(store: setting_instance) {
	let incompatible = false;
	const list: Record<string, boolean> = {};
	const list_strings: string[] = [];

	if (!store.incompatible) {
		return {
			incompatible,
			list,
			list_strings,
		};
	}

	Object.entries(store.incompatible).forEach(([key, val], index) => {
		if (Array.isArray(val)) {
			const value = useSettings.get(key);
			val = val as setting_value[];

			if (value && val.includes(value)) {
				incompatible = true;
				list[key] = val;

				if (store.incompatible_strings?.[index]) {
					list_strings[index] = store.incompatible_strings[index];
				} else {
					list_strings[index] = '';
				}
			}
		} else {
			const value = useSettings.get(key);

			if (JSON.stringify(val) == JSON.stringify(value)) {
				incompatible = true;
				list[key] = val;

				if (store.incompatible_strings?.[index]) {
					list_strings[index] = store.incompatible_strings[index];
				} else {
					list_strings[index] = '';
				}
			}
		}
	});

	return {
		incompatible,
		list,
		list_strings,
	};
}

export function SettingIncompatibleWith({
	list,
	strings,
}: {
	list: Record<string, boolean>;
	strings: string[];
}) {
	return (
		<div className='setting-incompatible-with colourful' {...exclude}>
			<Icon name={icons.error} identifier='setting-incompatible-with' />
			<strong className='setting-incompatible-with-text' {...exclude}>
				{tl(trans.incompatible)}
			</strong>
			<p className='setting-incompatible-with-list' {...exclude}>
				{Object.entries(list)
					.map(([key, val], index) => {
						let title = key;

						if (strings[index] && strings[index] != '') {
							return tl(strings[index]);
						}

						if (settings_store[key]?.title) {
							title = tl(settings_store[key].title) as string;
						}

						if (val === true) {
							return tl(trans.value_is_enabled, { v: title });
						} else if (val === false) {
							return tl(trans.value_is_disabled, { v: title });
						}

						//return tl(trans.value_is_value, { v: title, v2: settings_store[key]?.values?.[val].text || tl(settings_store[key]?.values?.[val].name) });
						return tl(trans.value_is_value, { v: title, v2: val });
					})
					.join(', ')}
			</p>
		</div>
	);
}
