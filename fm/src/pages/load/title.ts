/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { auth, page } from '@/build/page';
import { lang, tl, trans } from '@/build/trans';
import {
	correct_artist,
	correct_item_by_artist,
} from '@/components/music/lotus';
import { version } from '@/main';
import { html, render } from 'lighterhtml';

export function pageTitle() {
	let template = tl(trans.page_templates.type);
	if (!page.state.error) {
		if (
			(page.type == 'user' ||
				page.type == 'artist' ||
				page.type == 'events' ||
				page.type == 'tag') &&
			page.subpage != 'home' &&
			!(
				page.subpage.startsWith('playlists_') &&
				page.subpage.endsWith('_overview')
			)
		) {
			template = tl(trans.page_templates.name_type);
		} else if (page.type == 'album' || page.type == 'track') {
			template = tl(trans.page_templates.name_sister_type);
		}
	}

	let name = page.name;
	let sister = page.sister;

	if (page.type == 'album' || page.type == 'track') {
		name = correct_item_by_artist(name, sister);
		sister = correct_artist(sister);
	} else if (page.type == 'artist') {
		name = correct_artist(name);
	}

	let title;
	if (
		page.subpage != 'overview' &&
		page.subpage != 'event_overview' &&
		page.subpage != 'home' &&
		(page.type == 'user' ||
			page.type == 'artist' ||
			page.type == 'album' ||
			page.type == 'track' ||
			page.type == 'events' ||
			page.type == 'tag')
	) {
		title = tl(trans[page.subpage]);
	}

	if (page.type == 'settings' || page.type == 'bleh_settings') {
		title = tl(trans.settings);
	} else if (page.type == 'bleh_setup') title = tl(trans.bleh_setup);
	else if (page.type == 'bleh_sponsor') title = tl(trans.sponsor);
	else if (page.type == 'search') title = tl(trans.search);
	else if (page.type == 'overview' || page.type == 'home') {
		title = tl(trans.home);
	} else if (page.type == 'recommended') title = tl(trans.recommendations);
	else if (page.type == 'releases') title = tl(trans.releases);
	else if (page.type == 'events' && page.subpage == 'home') {
		title = tl(trans.events);
	} else if (page.type == 'bookmarks') title = tl(trans.bookmarks);
	else if (page.type == 'charts') title = tl(trans.charts);
	else if (page.type == 'labs') title = tl(trans.labs);
	else if (page.type == 'minis') title = tl(trans.minis);

	if (page.type == 'inbox') {
		if (page.subpage == 'notifications') {
			title = tl(trans.notifications);
		} else title = tl(trans.messages);
	}

	if (page.subpage.replace('event_', '').startsWith('shoutbox')) {
		title = tl(trans.shouts);
	} else if (page.subpage.startsWith('library')) title = tl(trans.library);
	else if (['obsessions_overview', 'obsessions_set'].includes(page.subpage)) {
		title = tl(trans.obsessions);
	} else if (page.subpage == 'obsessions_obsession') {
		title = tl(trans.obsession);
	} else if (page.subpage.startsWith('tags')) title = tl(trans.tags);
	else if (page.subpage.startsWith('listening-report')) {
		title = tl(trans.reports);
	} else if (page.subpage.startsWith('event_attendance')) {
		title = tl(trans.attendance);
	} else if (page.subpage == 'event_lineup') title = tl(trans.lineup);
	else if (
		page.subpage == 'playlists_playlists' ||
		(page.subpage.startsWith('playlists_') &&
			page.subpage.endsWith('_overview'))
	) {
		title = tl(trans.playlists);
	} else if (page.subpage == 'auth') title = tl(trans.connect_app);
	else if (page.subpage.startsWith('image') && page.type == 'artist') {
		title = tl(trans.photos);
	} else if (page.subpage.startsWith('image') && page.type == 'album') {
		title = tl(trans.artwork);
	} else if (page.subpage.startsWith('listeners')) {
		title = tl(trans.listeners);
	} else if (page.subpage == 'similar') title = tl(trans.similar_artists);
	else if (page.subpage.startsWith('wiki')) title = tl(trans.wiki);
	else if (page.subpage == 'lyrics') title = tl(trans.lyrics);

	if (page.subpage == 'overview' || page.subpage == 'event_overview') {
		if (page.type == 'user') title = tl(trans.profile);
		else if (page.type == 'artist') title = tl(trans.artist);
		else if (page.type == 'album') title = tl(trans.album);
		else if (page.type == 'track') title = tl(trans.track);
		else if (page.type == 'events') title = tl(trans.event);
		else if (page.type == 'tag') title = tl(trans.tag);
	}

	if (page.state.error) title = tl(trans.error);

	// TODO: template doesnt respect branding_type
	template = (template as string)
		.replace('{page}', title as string)
		.replace('{name}', name)
		.replace('{sister}', sister)
		.replace('{build}', version.build)
		.replace('{sku}', version.sku)
		.replace('{brand}', version.brand);

	document.title = template as string;

	if (page.structure.indicator) page_indicator();
}

function page_indicator() {
	render(
		page.structure.indicator,
		html`
			<div class="page-indicator-elem bleh">
				<strong class="page-indicator-sub page-indicator-head"
					>ver</strong
				>
				<span class="page-indicator-sub">${version.brand}</span>
				<span class="page-indicator-sub">${version.build}</span>
				<span class="page-indicator-sub">${version.sku}</span>
			</div>
			<div class="page-indicator-elem page">
				<strong class="page-indicator-sub page-indicator-head"
					>auth</strong
				>
				<span class="page-indicator-sub">${auth.name}</span>
				<span class="page-indicator-sub">${lang}</span>
			</div>
			<div class="page-indicator-elem page">
				<strong
					class="page-indicator-sub page-indicator-head"
					onclick=${() => console.info(page)}
					>page</strong
				>
				<span class="page-indicator-sub">${page.type}</span>
				<span class="page-indicator-sub">${page.subpage}</span>
			</div>
			<div class="page-indicator-elem page">
				<strong class="page-indicator-sub page-indicator-head"></strong>
				<span class="page-indicator-sub">${page.name || '?'}</span>
				<span class="page-indicator-sub">${page.sister || '?'}</span>
			</div>
		`,
	);
}
