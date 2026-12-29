/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page, root } from '@/build/page.ts';
import { createRef } from 'jsx-dom';
import { convert_to_select } from '@/components/select/select.tsx';
import {
	PanelTop,
	SeeMore,
	SeeMoreRow,
	ViewButtons,
} from '@/components/text/see_more.tsx';
import { PanelHead } from '@/components/text/head.tsx';
import { icons, SaveIcon } from '@/components/shared/icon.tsx';
import { tl, trans } from '@/build/trans.ts';
import { Tabbed, TabbedPage } from '@/components/tab/tabbed.tsx';
import { SettingGroup } from '@/components/settings/group.tsx';
import { SettingSwitch } from '@/components/settings/provider/switch.tsx';
import { SettingRange } from '@/components/settings/provider/range.tsx';
import { CardTip } from '@/components/text/tip.tsx';
import { menu_tooltip } from '@/components/shared/tooltips.tsx';
import {
	FloatingWindow,
	FloatingWindowContents,
} from '@/components/menu/floating_window.tsx';
import { SettingsFooter } from '@/components/form/footer.tsx';
import { Button } from '@/components/button/button.tsx';
import { get_token, Token } from '@/components/form/token.tsx';
import { SettingSelect } from '@/components/settings/provider/select.tsx';
import {
	prepareForRadio,
	select_prepare,
} from '@/components/settings/select.ts';
import { SettingRadio } from '@/components/settings/provider/radio';
import { isWrappedEligible } from './wrapped';
import { MenuContents, MenuLabel, MenuSeparator } from '@/components/menu/menu';
import { MenuRadio } from '@/components/settings/provider/menu/radio';
import { MenuSwitch } from '@/components/settings/provider/menu/switch';
import { MenuRange } from '@/components/settings/provider/menu/range';

export function profile_albums() {
	const panel = page.structure.main!.querySelector('#top-albums');
	if (!panel) return;

	panel.classList.remove('section-with-settings');

	const form = panel.querySelector(
		'#albums-chart-settings',
	) as HTMLFormElement;
	const list = panel.querySelector('#albums_range')!;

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
	head?.remove();

	if (form) {
		if (page.token == '') {
			page.token = get_token(form);
		}

		const timeframe = form.querySelector(
			'[name="chart_range_top_albums"]',
		) as HTMLSelectElement;
		const style = form.querySelector(
			'[name="chart_style_top_albums"]',
		) as HTMLSelectElement;
		const grid_length = form.querySelector(
			'[name="albums_image_grid_length"]',
		) as HTMLSelectElement;
		const chartlist_length = form.querySelector(
			'[name="albums_chartlist_length"]',
		) as HTMLSelectElement;

		const grid = createRef();
		const chart = createRef();

		form.classList = '';
		form.replaceChildren(
			<>
				<MenuSeparator />
				<MenuLabel>{tl(trans.behaviour)}</MenuLabel>
				<Token value={page.token} />
				<MenuRadio
					name={tl(trans.default_timeframe)}
					values={prepareForRadio(timeframe)}
					value={timeframe.value}
					id={timeframe.name}
				/>
				<MenuRadio
					name={tl(trans.chart_style)}
					values={prepareForRadio(style)}
					value={style.value}
					id={style.name}
					onChange={update}
				/>
				<MenuRadio
					name={tl(trans.chart_size)}
					values={prepareForRadio(grid_length)}
					value={grid_length.value}
					id={grid_length.name}
					ref={grid}
				/>
				<MenuRadio
					name={tl(trans.chart_size)}
					values={prepareForRadio(chartlist_length)}
					value={chartlist_length.value}
					id={chartlist_length.name}
					ref={chart}
				/>
				<Button menu accented type='submit'>
					<SaveIcon />
					{tl(trans.save)}
				</Button>
			</>,
		);

		form.remove();

		function update(v: string) {
			grid.current.setAttribute('data-hidden', String(v != 'grid'));
			chart.current.setAttribute('data-hidden', String(v != 'list'));
		}

		update(style.value);
	}

	panel.insertBefore(
		<PanelTop>
			<PanelHead top icon={icons.albums}>
				{tl(trans.albums)}
			</PanelHead>
			<ViewButtons accompany>{select_btn}</ViewButtons>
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
						const selected =
							link.searchParams.get('albums_date_preset');

						window.location.href = `${root}bleh/minis/collage?type=albums&timeframe=date_preset=${selected}&profile=${page.name}`;
					}}
				>
					{tl(trans.collage)}
				</SeeMore>
				<SeeMore
					blend
					iconPlacement='left'
					icon={icons.settings}
					chibi
					opens={
						<MenuContents>
							<MenuLabel>{tl(trans.visual)}</MenuLabel>
							<MenuSwitch bind='format_guest_features' />
							<MenuSwitch bind='show_guest_features' />
							<MenuSeparator />
							<MenuSwitch bind='grid_glow' />
							<MenuSwitch bind='seasonal_masks' />
							<MenuRange bind='gloss' />
							<MenuRadio bind='album_radius' />
							{form}
						</MenuContents>
					}
				>
					{tl(trans.settings)}
				</SeeMore>
			</ViewButtons>
		</PanelTop>,
		panel.firstElementChild,
	);

	return panel;
}
