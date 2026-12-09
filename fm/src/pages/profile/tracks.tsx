/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page, root } from '@/build/page.ts';
import { createRef } from 'jsx-dom';
import { PanelTop, SeeMore, ViewButtons } from '@/components/text/see_more.tsx';
import { PanelHead } from '@/components/text/head.tsx';
import { icons, SaveIcon } from '@/components/shared/icon.tsx';
import { tl, trans } from '@/build/trans.ts';
import { Tabbed, TabbedPage } from '@/components/tab/tabbed.tsx';
import { SettingGroup } from '@/components/settings/group.tsx';
import { SettingSwitch } from '@/components/settings/provider/switch.tsx';
import { CardTip } from '@/components/text/tip.tsx';
import { menu_tooltip } from '@/components/shared/tooltips.tsx';
import {
	FloatingWindow,
	FloatingWindowContents,
} from '@/components/menu/floating_window.tsx';
import { get_token, Token } from '@/components/form/token.tsx';
import { SettingSelect } from '@/components/settings/provider/select.tsx';
import { prepareForRadio, select_prepare } from '@/components/settings/select.ts';
import { SettingsFooter } from '@/components/form/footer.tsx';
import { Button } from '@/components/button/button.tsx';
import { SettingRadio } from '@/components/settings/provider/radio.tsx';
import { convert_to_select } from '@/components/select/select.tsx';
import { MenuContents, MenuLabel, MenuSeparator } from '@/components/menu/menu';
import { MenuSwitch } from '@/components/settings/provider/menu/switch';
import { MenuRadio } from '@/components/settings/provider/menu/radio';

export function profile_tracks() {
	const panel = page.structure.main!.querySelector('#top-tracks');
	if (!panel) return;

	panel.classList.remove('section-with-settings');

	const form = panel.querySelector('#track-chart-settings') as HTMLFormElement;
	const list = panel.querySelector('#tracks_range')!;

	const collage_btn = createRef();

	const select_btn = panel.querySelector(
		'.dropdown-menu-clickable-button',
	) as HTMLButtonElement;

	if (select_btn) {
		convert_to_select(select_btn);
		select_btn.classList.remove(
			'section-control',
			'dropdown-menu-clickable-button',
		);
	}

	const head = panel.querySelector(':scope > h2');
	if (head) head.remove();

	if (form) {
		if (page.token == '') {
			page.token = get_token(form);
		}

		const timeframe = form.querySelector(
			'[name="chart_range_top_tracks"]',
		) as HTMLSelectElement;
		const chartlist_length = form.querySelector(
			'[name="chart_length_top_tracks"]',
		) as HTMLSelectElement;

		form.classList = '';
		form.replaceChildren(
			<>
				<MenuSeparator />
				<MenuLabel>
					{tl(trans.behaviour)}
				</MenuLabel>
				<Token value={page.token} />
				<MenuRadio
					name={tl(trans.default_timeframe)}
					values={prepareForRadio(timeframe)}
					value={timeframe.value}
					id={timeframe.name}
				/>
				<MenuRadio
					name={tl(trans.chart_size)}
					values={prepareForRadio(chartlist_length)}
					value={chartlist_length.value}
					id={chartlist_length.name}
				/>
				<Button
					menu
					accented
					type='submit'
				>
					<SaveIcon />
					{tl(trans.save)}
				</Button>
			</>,
		);

		form.remove();
	}

	panel.insertBefore(
		<PanelTop>
			<PanelHead top icon={icons.tracks}>
				{tl(trans.tracks)}
			</PanelHead>
			<ViewButtons accompany>
				{select_btn}
			</ViewButtons>
			<ViewButtons>
				<SeeMore
					blend
					iconPlacement='left'
					icon={icons.collage}
					ref={collage_btn}
					onClick={() => {
						const btn = list.querySelector(
							'.dropdown-menu-clickable-item--selected',
						);
						if (!btn) return;

						const link = new URL(
							'https://www.last.fm' + btn.getAttribute('href'),
						);
						const selected = link.searchParams.get(
							'tracks_date_preset',
						);

						window.location.href =
							`${root}bleh/minis/collage?type=tracks&timeframe=date_preset=${selected}&profile=${page.name}`;
					}}
				>
					{tl(trans.collage)}
				</SeeMore>
				<SeeMore
					blend
					iconPlacement='left'
					icon={icons.settings}
					chibi
					opens={(
						<MenuContents>
							<MenuLabel>
								{tl(trans.visual)}
							</MenuLabel>
							<MenuSwitch bind='format_guest_features' />
							<MenuSwitch bind='show_guest_features' />
							<MenuRadio bind='album_radius' />
							<MenuSeparator />
							<MenuRadio bind='track_layout' />
							<MenuRadio bind='expand_tracks' />
							<MenuRadio bind='track_album_name_location' />
							<MenuSeparator />
							<MenuRadio bind='count_bar_style' />
							<MenuRadio bind='count_bar_axis' />
							{form}
						</MenuContents>
					)}
				>
					{tl(trans.settings)}
				</SeeMore>
			</ViewButtons>
		</PanelTop>,
		panel.firstElementChild,
	);

	return panel;
}
