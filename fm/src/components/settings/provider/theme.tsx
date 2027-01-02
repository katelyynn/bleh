/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { auth } from '@/build/page.ts';
import { dark_themes, getThemes, light_themes, theme } from '@/build/theme.ts';
import { tl, trans } from '@/build/trans.ts';
import {
	theme_min,
	theme_schedule_dialog,
} from '@/components/dialog/theme_schedule.tsx';
import { match } from '@/components/settings/dynamic_theming.ts';
import { SettingGroup } from '@/components/settings/group.tsx';
import { SettingCheckbox } from '@/components/settings/provider/checkbox.tsx';
import { SettingLabel } from '@/components/settings/provider/main.tsx';
import { avatar } from '@/components/shared/avatar.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips.tsx';
import { useSettings } from '@/page.tsx';
import { exclude } from '@/types/generic';
import { createRef, ReactElement, ReactNode } from 'jsx-dom';

interface SettingThemeProps {
	theme: theme_response;
	onChange?: (val: theme_response) => void;
}

interface theme_response {
	id: string;
	adaptive: boolean;
	theme_day: string;
	theme_night: string;
}

export function SettingTheme({ theme, onChange }: SettingThemeProps) {
	const themes = getThemes();

	const bright: ThemeBubbleElement[] = [];
	const moody: ThemeBubbleElement[] = [];
	const adaptive = createRef();
	const adaptive_tip = createRef();
	const adaptive_tip_wrap = createRef();

	const uuid = crypto.randomUUID();

	useSettings.on('theme', (val, id) => {
		if (id == uuid) return;

		theme.id = val as string;
		update();
	});

	useSettings.on('theme_schedule', (val, id) => {
		if (id == uuid) return;

		theme.adaptive = val as boolean;
		update();
	});

	useSettings.on('theme_day', (val, id) => {
		if (id == uuid) return;

		theme.theme_day = val as string;
		update();
	});

	useSettings.on('theme_night', (val, id) => {
		if (id == uuid) return;

		theme.theme_night = val as string;
		update();
	});

	const wrap = (
		<>
			<SettingGroup>
				<ThemeRow
					icon={icons.bright}
					label={tl(trans.bright.name)}
					body={tl(trans.bright.body)}
				>
					{light_themes.map((id: string, i: number) => {
						const elem = (
							<ThemeBubble
								id={id}
								active={is_active(id, theme)}
								onChange={(id: string) =>
									set({ id, adaptive: false })
								}
								key={i}
							/>
						) as ThemeBubbleElement;

						bright.push(elem);

						return elem;
					})}
				</ThemeRow>
				<ThemeRow
					icon={icons.moody}
					label={tl(trans.moody.name)}
					body={tl(trans.moody.body)}
				>
					{dark_themes.map((id: string, i: number) => {
						const elem = (
							<ThemeBubble
								id={id}
								active={is_active(id, theme)}
								onChange={(id: string) =>
									set({ id, adaptive: false })
								}
								key={i}
							/>
						) as ThemeBubbleElement;

						moody.push(elem);

						return elem;
					})}
				</ThemeRow>
				<SettingCheckbox
					bind='theme_schedule'
					onChange={(val: boolean) => {
						// handled already
						if (!theme.adaptive && !val) return;

						set({
							id: match() as string,
							adaptive: val,
						});
					}}
					ref={adaptive}
				/>
			</SettingGroup>
			<p className='card-tip' ref={adaptive_tip_wrap}>
				<span ref={adaptive_tip} />
				<a
					className='card-tip-link'
					onClick={() =>
						theme_schedule_dialog({
							onChange: (val: theme_min) => {
								set({
									...val,
								});
								match();
							},
						})
					}
				>
					{tl(trans.change_schedule)}
				</a>
			</p>
		</>
	);

	function update() {
		if (adaptive.current.value != theme.adaptive) {
			adaptive.current.value = theme.adaptive;
		}

		adaptive_tip_wrap.current.setAttribute('aria-hidden', !theme.adaptive);
		adaptive_tip.current.textContent = tl(trans.adaptive_tip, {
			day: tl(themes[theme.theme_day].name),
			night: tl(themes[theme.theme_night].name),
		});

		update_children(bright);
		update_children(moody);
	}

	function update_children(list: ThemeBubbleElement[]) {
		list.forEach((entry) => {
			entry.active = is_active(entry.id, theme);
		});
	}

	update();

	return wrap;

	function set(val: {
		id?: string;
		adaptive?: boolean;
		theme_day?: string;
		theme_night?: string;
	}) {
		theme = {
			...theme,
			...val,
		};

		useSettings.set('theme', theme.id, uuid);
		useSettings.set('theme_schedule', theme.adaptive, uuid);
		useSettings.set('theme_day', theme.theme_day, uuid);
		useSettings.set('theme_night', theme.theme_night, uuid);

		update();

		if (onChange) onChange(theme);
	}
}

function is_active(id: string, state: theme_response) {
	return state.id == id;
}

interface ThemeRowProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	icon?: string;
	label: string;
	body?: string;
	children: ReactNode;
}

export function ThemeRow({ ref, icon, label, body, children }: ThemeRowProps) {
	return (
		<div className={['setting', 'theme-row']} ref={ref} {...exclude}>
			<SettingLabel name={label} body={body} icon={icon} />
			<div className='theme-bubbles' {...exclude}>
				{children}
			</div>
		</div>
	);
}

interface ThemeBubbleProps {
	active?: boolean;
	id: string;
	onChange?: (val: string) => void;
}

type ThemeBubbleElement = ReactElement &
	HTMLButtonElement & {
		active: boolean;
	};

export function ThemeBubble({ active, id, onChange }: ThemeBubbleProps) {
	const source: theme = getThemes()[id];

	const bubble = (
		<button
			type='button'
			className={['btn', 'theme-bubble']}
			onClick={() => {
				active = true;

				if (onChange) onChange(id);

				update();
			}}
			{...exclude}
		>
			<ThemePreview id={id} type={source.type} />
			{source.icon && (
				<div className='theme-icon' {...exclude}>
					<Icon name={source.icon} />
				</div>
			)}
			<strong>
				<span className='theme-name' {...exclude}>
					{tl(source.name)}
				</span>
			</strong>
			{source.new_release && (
				<label className='theme-bubble-new colourful' {...exclude}>
					{tl(trans.new)}
				</label>
			)}
		</button>
	) as ThemeBubbleElement;

	Object.defineProperty(bubble, 'id', {
		get() {
			return id;
		},
	});

	Object.defineProperty(bubble, 'active', {
		get() {
			return active;
		},
		set(val: boolean) {
			active = val;
			update();
		},
	});

	function update() {
		bubble.setAttribute('aria-selected', String(active));
	}

	update();

	hover_tooltip(bubble, <Tooltip>{tl(source.name)}</Tooltip>, {
		delay: [100, 0],
	});

	return bubble;
}

interface ThemePreviewProps {
	id: string;
	type: 'light' | 'dark';
}

function ThemePreview({ id, type }: ThemePreviewProps) {
	return (
		<div className='bubble' {...exclude}>
			<div
				className={['inner', 'theme-preview']}
				data-bleh--theme={id}
				data-bleh--theme_type={type}
				{...exclude}
			>
				<div className='preview-inner' {...exclude}>
					<div
						className='preview-image'
						style={{
							backgroundImage: `url(${avatar(
								auth.avatar,
								'avatar300s',
							)})`,
						}}
						{...exclude}
					/>
					<div className='preview-card' {...exclude}>
						<div className='preview-card-main' {...exclude}>
							<div className='preview-header' {...exclude}>
								Aa
							</div>
							<div className='preview-text' {...exclude} />
							<div
								className={['preview-text', 'row-2']}
								{...exclude}
							/>
							<div
								className={['preview-text', 'row-3']}
								{...exclude}
							/>
						</div>
						<div className='preview-card-side' {...exclude} />
					</div>
				</div>
			</div>
		</div>
	);
}
