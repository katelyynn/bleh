/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { album_track_corrections, artist_corrections } from '@/build/music.ts';
import {
	oracle_albums,
	oracle_artists,
	oracle_tracks,
	page,
	root,
} from '@/build/page';
import { tl, trans } from '@/build/trans';
import { Div, Span } from '@/components/jsx/elements';
import { lotus, lotus_modal } from '@/components/music/lotus.tsx';
import { manage_oracle_data, oracle_data } from '@/components/music/oracle.tsx';
import { SettingGroup } from '@/components/settings/group.tsx';
import { SettingAction } from '@/components/settings/provider/action.tsx';
import { SettingCheckbox } from '@/components/settings/provider/checkbox.tsx';
import { SettingInfo } from '@/components/settings/provider/info.tsx';
import { SettingOptions } from '@/components/settings/provider/options.tsx';
import { SettingSelect } from '@/components/settings/provider/select.tsx';
import { SettingSwitch } from '@/components/settings/provider/switch.tsx';
import { icons } from '@/components/shared/icon.tsx';
import { BetaIndicator } from '@/components/shared/indicator.tsx';
import { PanelHead } from '@/components/text/head.tsx';
import { SeeMore } from '@/components/text/see_more.tsx';
import { CardTip } from '@/components/text/tip.tsx';
import { useSettings } from '@/page.tsx';
import { createRef } from 'jsx-dom';

export function playback() {
	let total_artists = 0;
	let total_album_tracks = 0;

	if (artist_corrections) {
		total_artists = Object.keys(artist_corrections).length;
	}
	if (album_track_corrections) {
		total_album_tracks = Object.values(album_track_corrections).reduce(
			(sum, album_tracks) => sum + Object.keys(album_tracks).length,
			0,
		);
	}

	let lotus_version_text;
	if (artist_corrections.version == album_track_corrections.version) {
		lotus_version_text = artist_corrections.version;
	} else {
		lotus_version_text = `${artist_corrections.version}, ${album_track_corrections.version}`;
	}

	const header_preview = createRef();

	useSettings.on('format_guest_features', render_header_preview);
	useSettings.on('show_guest_features', render_header_preview);

	function render_header_preview() {
		const format = useSettings.get('format_guest_features');
		const show_artist_tag = useSettings.get('show_guest_features');

		header_preview.current.replaceChildren(
			<Div className={['page-header', 'no-margin', 'demo']}>
				<Div className='page-header-info'>
					<Div className='title-container'>
						<h1
							className='header-new-title page-header-title'
							data-kate-processed='true'
						>
							<Div className='title'>
								THE END
								{!format &&
									' (feat. will.i.am & Jessica Pratt)'}
							</Div>
							{format && show_artist_tag && (
								<Div className='feat' data-tag-group='guests'>
									feat. will.i.am & Jessica Pratt
								</Div>
							)}
						</h1>
					</Div>
					<h2 className='page-header-artist artist-for-track'>
						<Span itemProp='byArtist'>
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
						</Span>
					</h2>
				</Div>
			</Div>,
		);
	}

	page.structure.main!.replaceChildren(
		<>
			<section className='bleh--panel'>
				<PanelHead icon={icons.lotus}>
					{tl(trans.music_corrections)}
				</PanelHead>
				<div className='inner-preview pad'>
					<div className='lotus-preview'>
						<div className='lotus-preview-inner before icon-mask'>
							<h1 className='lotus-preview-header'>
								mY aNtI-aIrCrAfT fRiEnD
							</h1>
							<h2 className='lotus-preview-sub'>jUlIe</h2>
						</div>
						<div className='lotus-preview-inner after'>
							<h1 className='lotus-preview-header'>
								my anti-aircraft friend
							</h1>
							<h2 className='lotus-preview-sub'>julie</h2>
						</div>
					</div>
				</div>
				<SettingGroup>
					<SettingSwitch bind='corrections' />
					<SettingInfo name={tl(trans.current_version)}>
						<p>{lotus_version_text}</p>
						<SeeMore
							icon={icons.update}
							iconPlacement='left'
							onClick={() => lotus(true)}
						>
							{tl(trans.update_check)}
						</SeeMore>
					</SettingInfo>
					<SettingInfo name={tl(trans.corrections_loaded)}>
						<p>
							{tl(trans.corrections_loaded_value, {
								c1: total_artists,
								c2: total_album_tracks,
							})}
						</p>
						<SeeMore onClick={() => lotus_modal()}>
							{tl(trans.view_all)}
						</SeeMore>
					</SettingInfo>
					<SettingInfo name={tl(trans.help_contribute)}>
						<SeeMore
							href='https://github.com/katelyynn/lotus/issues/new/choose'
							external
						>
							{tl(trans.suggest_correction)}
						</SeeMore>
					</SettingInfo>
				</SettingGroup>
				<CardTip>{tl(trans.lotus_edit_notice)}</CardTip>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.redirect}>
					{tl(trans.redirections)}
				</PanelHead>
				<SettingGroup>
					<SettingSwitch bind='prefer_no_redirect' />
					<SettingAction
						name={tl(trans.legacy_redirects.name)}
						body={tl(trans.legacy_redirects.body)}
					>
						<SeeMore href={`${root}settings/website`} external>
							{tl(trans.change_now)}
						</SeeMore>
					</SettingAction>
					<SettingSwitch bind='travis' />
				</SettingGroup>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.track}>
					{tl(trans.smart_music_titles)}
				</PanelHead>
				<div className='inner-preview pad flex' ref={header_preview} />
				<SettingGroup>
					<SettingSwitch bind='format_guest_features' />
					<SettingSwitch bind='show_guest_features' />
					<SettingSwitch bind='show_remaster_tags' />
				</SettingGroup>
				<SettingGroup>
					<SettingOptions name={tl(trans.romanise_titles)}>
						<SettingCheckbox bind='romanise_jp' standalone />
						<SettingCheckbox bind='romanise_ko' standalone />
					</SettingOptions>
					<SettingCheckbox bind='romanise_lyrics' />
				</SettingGroup>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.oracle}>
					oracle
					<BetaIndicator />
				</PanelHead>
				<SettingGroup>
					<SettingSwitch bind='oracle_beta' />
					<SettingSelect
						bind='tracklist_source'
						values={page.state.tracklist_sources}
					/>
					<SettingInfo name={tl(trans.current_version)}>
						<p>
							{oracle_artists.version}, {oracle_albums.version},{' '}
							{oracle_tracks.version}
						</p>
						<SeeMore
							icon={icons.update}
							iconPlacement='left'
							onClick={() => oracle_data(true)}
						>
							{tl(trans.update_check)}
						</SeeMore>
					</SettingInfo>
					<SettingAction name={tl(trans.manage_data)}>
						<SeeMore onClick={() => manage_oracle_data()}>
							{tl(trans.view_all)}
						</SeeMore>
					</SettingAction>
				</SettingGroup>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.more}>
					{tl(trans.miscellaneous)}
				</PanelHead>
				<SettingGroup>
					<SettingSwitch bind='glacier_library_graphs' />
				</SettingGroup>
			</section>
		</>,
	);

	render_header_preview();
}
