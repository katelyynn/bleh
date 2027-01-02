/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { auth, discord, page, root } from '@/build/page';
import { sponsor_list } from '@/build/sponsor';
import { tl, trans } from '@/build/trans';
import { Button } from '@/components/button/button.tsx';
import { FooterFill } from '@/components/dialog/dialog';
import { checkup_page_structure } from '@/components/page/structure';
import { SettingGroup } from '@/components/settings/group.tsx';
import { SettingCheckbox } from '@/components/settings/provider/checkbox.tsx';
import { SettingColour } from '@/components/settings/provider/colour.tsx';
import { SettingInput } from '@/components/settings/provider/input.tsx';
import {
	SettingOptions,
	SettingOptionsSeparator,
} from '@/components/settings/provider/options.tsx';
import { SettingRadio } from '@/components/settings/provider/radio.tsx';
import { SettingRange } from '@/components/settings/provider/range.tsx';
import { SettingSwitch } from '@/components/settings/provider/switch.tsx';
import { SettingTheme } from '@/components/settings/provider/theme.tsx';
import { colour_type } from '@/components/settings/swatch.ts';
import { avatar } from '@/components/shared/avatar';
import { Icon, icons, SaveIcon } from '@/components/shared/icon.tsx';
import { sponsor } from '@/components/sponsor';
import { SeeMore } from '@/components/text/see_more.tsx';
import { version } from '@/main';
import {
	register_background,
	update_page,
	useSeasons,
	useSettings,
} from '@/page';
import { TrackPreview } from '@/pages/bleh_settings/interface.tsx';
import { createRef, ReactNode } from 'jsx-dom';

interface SetupPage {
	id: string;
	content: () => ReactNode;
}

export function bleh_setup() {
	if (!auth.name) {
		window.location.href = `${root}login?next=bleh/setup`;
		return;
	}

	page.structure.container = document.body.querySelector('.page-content')!;
	try {
		page.structure.row = page.structure.container.querySelector('.row')!;
		page.structure.main = page.structure.row.querySelector('.col-main')!;
		page.structure.side = page.structure.row.querySelector('.col-sidebar')!;
	} catch {
		log('unable to find elements', 'page structure');
	}

	const content_top = document.body.querySelector('.content-top')!;

	checkup_page_structure(false, content_top);

	page.type = 'bleh_setup';
	page.subpage = '';

	if (auth.avatar) {
		register_background(avatar(auth.avatar, 'ar0'));
	} else register_background(null);

	log('status is', 'page', 'info', page);

	update_page();

	// remove error stuff cus we control this page
	page.structure.row!.removeChild(page.structure.row!.firstElementChild!);
	page.structure.row!.removeChild(page.structure.row!.firstElementChild!);

	page.structure.container.classList.add('has-cards-view');
	page.structure.content!.classList.add('cards-view');

	const masthead = document.body.querySelector('.masthead')!;
	masthead.classList.add('in-setup');

	let transition_time = 200;

	if (useSettings.get('reduced_motion')) transition_time = 0;

	useSettings.on('reduced_motion', (v) => {
		transition_time = v ? 0 : 200;
	});

	const season = useSeasons.get().current;

	const header_preview = createRef();

	useSettings.on('format_guest_features', render_header_preview);
	useSettings.on('show_guest_features', render_header_preview);

	function render_header_preview() {
		if (!header_preview.current) return;

		const format = useSettings.get('format_guest_features');
		const show_artist_tag = useSettings.get('show_guest_features');

		header_preview.current.replaceChildren(
			<div className='page-header-info'>
				<div className='title-container'>
					<h1
						className='header-new-title page-header-title'
						data-kate-processed='true'
					>
						<div className='title'>
							THE END
							{!format && ' (feat. will.i.am & Jessica Pratt)'}
						</div>
						{format && show_artist_tag && (
							<div className='feat' data-tag-group='guests'>
								feat. will.i.am & Jessica Pratt
							</div>
						)}
					</h1>
				</div>
				<h2 className='page-header-artist artist-for-track'>
					<span itemProp='byArtist' style={{ display: 'flex' }}>
						<a className='header-new-crumb'>A$AP Rocky</a>
						{', '}
						{format && (
							<>
								<a className='header-new-crumb'>will.i.am</a>
								{', '}
								<a className='header-new-crumb'>
									Jessica Pratt
								</a>
							</>
						)}
					</span>
				</h2>
			</div>,
		);
	}

	const track_preview = createRef();

	useSettings.on('track_album_name_location', render_track_preview);
	useSettings.on('track_layout', render_track_preview);
	useSettings.on('expand_tracks', render_track_preview);

	function render_track_preview() {
		if (!track_preview.current) return;

		const album_name_location = useSettings.get(
			'track_album_name_location',
		) as string;
		const track_layout = useSettings.get('track_layout') as string;
		const expand_tracks = useSettings.get('expand_tracks') as string;

		const avi = avatar(auth.avatar, 'avatar170s');

		track_preview.current.replaceChildren(
			<table
				className='chartlist chartlist--with-image chartlist--with-loved chartlist--with-artist chartlist--with-more'
				data-theme={useSettings.get('theme')}
			>
				<tbody>
					<TrackPreview
						playing
						avatar={avi}
						album_name_location={album_name_location}
						track_layout={track_layout}
						expand_tracks={expand_tracks}
					/>
					<TrackPreview
						avatar={avi}
						album_name_location={album_name_location}
						track_layout={track_layout}
						expand_tracks={expand_tracks}
					/>
				</tbody>
			</table>,
		);
	}

	let current_page = 0;
	const pages: SetupPage[] = [
		{
			id: 'start',
			content: () => (
				<>
					<p>
						{tl(trans.welcome_to_bleh, {
							b: version.brand,
							break: <br />,
						})}
					</p>
				</>
			),
		},
		{
			id: 'accessibility',
			content: () => (
				<>
					<p>{tl(trans.accessibility_explain)}</p>
					<SettingGroup>
						<SettingSwitch bind='reduced_motion' />
						<SettingSwitch bind='reduced_flashing' />
						<SettingSwitch bind='show_scroller' />
						<SettingSwitch bind='underline_links' />
					</SettingGroup>
					<SettingGroup>
						<SettingRadio bind='font_choice' />
						<SettingInput bind='font' showLabel={false} />
					</SettingGroup>
				</>
			),
		},
		{
			id: 'themes',
			content: () => (
				<>
					<SettingTheme
						theme={{
							id: useSettings.get('theme') as string,
							adaptive: useSettings.get(
								'theme_schedule',
							) as boolean,
							theme_day: useSettings.get('theme_day') as string,
							theme_night: useSettings.get(
								'theme_night',
							) as string,
						}}
					/>
					<SettingGroup>
						<SettingSwitch bind='solarium' />
						<SettingRange bind='sat_bg' />
					</SettingGroup>
				</>
			),
		},
		{
			id: 'colours',
			content: () => (
				<>
					<SettingColour
						colour={{
							type: useSettings.get('accent_type') as colour_type,
							hue: useSettings.get('hue') as number,
							sat: useSettings.get('sat') as number,
							lit: useSettings.get('lit') as number,
						}}
						season={season}
					/>
					<SettingGroup>
						<SettingOptions
							name={tl(trans.change_my_colour_when.name)}
							body={tl(trans.change_my_colour_when.body)}
							id='setting_change_my_colour_when'
						>
							<SettingCheckbox
								standalone
								bind='hue_from_artist'
							/>
							<SettingCheckbox standalone bind='hue_from_album' />
							<SettingCheckbox standalone bind='hue_from_track' />
							<SettingOptionsSeparator />
							<SettingCheckbox
								standalone
								bind='colourful_tracks'
							/>
							<SettingCheckbox
								standalone
								bind='colourful_tracks_all'
							/>
						</SettingOptions>
					</SettingGroup>
				</>
			),
		},
		{
			id: 'music',
			content: () => (
				<>
					<p>{tl(trans.music_explain)}</p>
					<div
						className='inner-preview pad flex'
						ref={header_preview}
						style={{ display: 'none' }}
					/>
					<SettingGroup>
						<SettingSwitch bind='corrections' />
						<SettingSwitch bind='format_guest_features' />
						<SettingOptions name={tl(trans.romanise_titles)}>
							<SettingCheckbox bind='romanise_jp' standalone />
							<SettingCheckbox bind='romanise_ko' standalone />
						</SettingOptions>
					</SettingGroup>
				</>
			),
		},
		{
			id: 'music',
			content: () => (
				<>
					<p>{tl(trans.music_explain)}</p>
					<div
						className='inner-preview pad'
						ref={track_preview}
						style={{ display: 'none' }}
					/>
					<SettingGroup>
						<SettingRadio bind='track_layout' />
						<SettingRadio bind='expand_tracks' />
						<SettingRadio bind='track_album_name_location' />
					</SettingGroup>
				</>
			),
		},
		{
			id: 'end',
			content: () => {
				// stalled til now so its downloaded
				const katelyn =
					sponsor_list.related.special[0] || 'dressupdarling';

				return (
					<>
						<p>
							{tl(trans.setup_end, {
								b: version.brand,
								settings: (
									<a href={`${root}bleh`}>
										{tl(trans.setup_end.settings)}
									</a>
								),
							})}
						</p>
						<div className={['campfire-cta', 'standalone']}>
							<a
								className={['btn', 'campfire-cta-btn']}
								href={`https://discord.gg/${discord}`}
								target='_blank'
							>
								<div
									className={[
										'campfire-cta-icon',
										'colourful',
										'discord',
									]}
								>
									<Icon name={icons.discord} />
								</div>
								<div className='campfire-cta-text'>
									<strong className='campfire-cta-text-head'>
										{tl(trans.join_discord)}
									</strong>
								</div>
							</a>
							<a
								className={['btn', 'campfire-cta-btn']}
								onClick={() => sponsor()}
							>
								<div
									className={[
										'campfire-cta-icon',
										'colourful',
										'sponsor',
									]}
								>
									<Icon name={icons.sponsor} />
								</div>
								<div className='campfire-cta-text'>
									<strong className='campfire-cta-text-head'>
										{tl(trans.sponsor)}
									</strong>
								</div>
							</a>
							<a
								className={['btn', 'campfire-cta-btn']}
								href={`${root}user/${katelyn}`}
								target='_blank'
							>
								<div
									className={[
										'campfire-cta-icon',
										'colourful',
									]}
								>
									<Icon name={icons.follow} />
								</div>
								<div className='campfire-cta-text'>
									<strong className='campfire-cta-text-head'>
										{tl(trans.follow_user, {
											u: (
												<a className='mention'>
													<span className='at'>
														@
													</span>
													{katelyn}
												</a>
											),
										})}
									</strong>
								</div>
							</a>
						</div>
					</>
				);
			},
		},
	];

	const setup = createRef();
	const content = createRef();
	const footer = createRef();

	page.structure.main!.replaceChildren(
		<section className={['setup', 'sour']} ref={setup}>
			<div className='setup-top'>
				<div className={['avatar', 'setup-avatar']}>
					<img
						src={avatar(auth.avatar, 'avatar170s')}
						alt={auth.name}
					/>
				</div>
				<div className='setup-info'>
					<h1 className='setup-head'>
						{tl(trans.welcome, {
							u: (
								<a
									className='mention'
									href={`${root}user/${auth.name}`}
								>
									<span className='at'>@</span>
									{auth.name}
								</a>
							),
						})}
					</h1>
					<h2 className='setup-head-sub'>
						{tl(trans.bleh_setup_guide)}
					</h2>
				</div>
			</div>
			<div className='setup-content' ref={content} />
			<div className='setup-footer' ref={footer} />
		</section>,
	);

	function update() {
		const last_seen_page = current_page;
		const page_data = pages[current_page];

		setup.current.setAttribute('data-page', page_data.id);
		setup.current.setAttribute('data-animating', 'true');

		setTimeout(() => {
			if (current_page != last_seen_page) return;
			setup.current.setAttribute('data-animating', 'false');

			content.current.replaceChildren(page_data.content());

			console.error(current_page, pages.length);

			footer.current.replaceChildren(
				<>
					{current_page == 0 ? (
						<SeeMore
							iconPlacement='left'
							icon={icons.x}
							href={`${root}user/${auth.name}`}
						>
							{tl(trans.skip)}
						</SeeMore>
					) : (
						<SeeMore
							iconPlacement='left'
							icon={icons.chevronLeft}
							onClick={go_back}
						>
							{tl(trans.back)}
						</SeeMore>
					)}
					<FooterFill />
					{current_page == pages.length - 1 ? (
						<Button primary onClick={go_next}>
							<SaveIcon />
							{tl(trans.finish)}
							<Icon name={icons.chevronRight} indicator />
						</Button>
					) : (
						<Button primary onClick={go_next}>
							{tl(trans.next)}
							<div className={['new-badge', 'count-badge']}>
								{current_page}/{pages.length - 1}
							</div>
							<Icon name={icons.chevronRight} indicator />
						</Button>
					)}
				</>,
			);
		}, transition_time);
	}

	update();

	function go_back() {
		if (current_page <= 0) return;

		current_page--;
		update();
	}

	function go_next() {
		if (current_page == pages.length - 1) {
			window.location.href = `${root}user/${auth.name}`;
			return;
		}

		current_page++;
		update();
	}
}
