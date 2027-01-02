/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page, root } from '@/build/page.ts';
import { copy, get_language_name, translate } from '@/build/tools.ts';
import { lang, tl, trans } from '@/build/trans.ts';
import { Button } from '@/components/button/button.tsx';
import { markdown } from '@/components/markdown/markdown.tsx';
import {
	MarkdownUsage,
	MarkdownUsageItem,
} from '@/components/markdown/usage.tsx';
import { MenuContents, MenuSeparator } from '@/components/menu/menu.tsx';
import { MenuSwitch } from '@/components/settings/provider/menu/switch';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { Tooltip } from '@/components/shared/tooltips.tsx';
import { TranslatedHeader } from '@/components/shared/translate.tsx';
import { PanelHead } from '@/components/text/head.tsx';
import { PanelTop, SeeMore, ViewButtons } from '@/components/text/see_more.tsx';
import { useSettings } from '@/page.tsx';
import { create_profile_note_panel } from '@/pages/profile/profile.tsx';
import { profile_cache } from '@/types/profile.ts';
import { createRef } from 'jsx-dom';

export type AboutElement = HTMLDivElement & {
	translated: boolean;
};

export const profile_bio_markdown_settings = {
	allow_headers: true,
	allow_banners: true,
	allow_icons: true,
	allow_hue: true,
	allow_fonts: true,
	allow_socials: true,
	allow_alignment: true,
	allow_lists: true,
};

export function profile_about(
	panel: AboutElement,
	text: string,
	own_profile: boolean,
	cache: profile_cache,
) {
	const head = panel.querySelector('h2');
	if (head) head.remove();

	let profile_note = '';

	if (!own_profile) {
		const notes = JSON.parse(
			localStorage.getItem('bleh_profile_notes') || '{}',
		);
		profile_note = notes[page.name];
	}

	const add_note = createRef();
	const translator = createRef();

	const uses_md =
		cache.banner ||
		cache.hue ||
		cache.sat ||
		cache.lit ||
		cache.font ||
		cache.username;

	panel.insertBefore(
		<PanelTop>
			<PanelHead
				top
				icon={icons.about}
				hover={
					uses_md ? (
						<Tooltip>
							<MarkdownUsage>
								<>
									{cache.banner && (
										<MarkdownUsageItem
											type='banner'
											value=''
										/>
									)}
									{cache.hue != undefined &&
										cache.sat != undefined &&
										cache.lit != undefined && (
											<MarkdownUsageItem
												type='accent'
												value={`${cache.hue}, ${cache.sat}, ${cache.lit}`}
											/>
										)}
									{(cache.username || cache.font) && (
										<MarkdownUsageItem
											type='font'
											value={`${cache.username} ${cache.font} ${cache.font_style}`}
										/>
									)}
								</>
							</MarkdownUsage>
						</Tooltip>
					) : undefined
				}
			>
				{tl(trans.about)}
			</PanelHead>
			<ViewButtons blend blendV2>
				{own_profile ? (
					<SeeMore
						blend
						iconPlacement='left'
						icon={icons.edit}
						href={`${root}settings#id_about_me`}
					>
						{tl(trans.edit)}
					</SeeMore>
				) : (
					!profile_note && (
						<SeeMore
							blend
							iconPlacement='left'
							icon={icons.plus}
							ref={add_note}
							onClick={() => {
								create_profile_note_panel(profile_note);
								add_note.current.remove();
							}}
						>
							{tl(trans.add_note)}
						</SeeMore>
					)
				)}
				<SeeMore
					blend
					chibi
					iconPlacement='left'
					icon={icons.more}
					opens={
						<MenuContents>
							<MenuSwitch bind='bio_markdown' />
							<MenuSeparator />
							<Button
								menu
								ref={translator}
								onClick={() => {
									translator.current.setAttribute(
										'disabled',
										'',
									);

									if (panel.translated) return;

									translate(text, lang).then((res) => {
										panel.translated = true;

										if (useSettings.get('bio_markdown')) {
											res.translated = markdown(
												res.translated,
												profile_bio_markdown_settings,
											);
											res.translated.classList.add(
												'about-me-content',
											);
										}

										const detected = get_language_name(
											res.detected,
										);

										panel.appendChild(
											<>
												<TranslatedHeader
													from={detected}
												/>
												<div className='translated-body'>
													{res.translated}
												</div>
											</>,
										);
									});
								}}
							>
								<Icon name={icons.translate} />
								{tl(trans.translate)}
							</Button>
							<Button
								menu
								onClick={() => {
									copy(text);
								}}
							>
								<Icon name={icons.copy} />
								{tl(trans.copy_text)}
							</Button>
						</MenuContents>
					}
				>
					{tl(trans.more)}
				</SeeMore>
			</ViewButtons>
		</PanelTop>,
		panel.firstChild,
	);

	if (!own_profile && profile_note) {
		create_profile_note_panel(profile_note);
	}
}
