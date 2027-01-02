/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page, urls } from '@/build/page';
import { tl, trans } from '@/build/trans';
import { nag_bar } from '@/components/dialog/nag_bar';
import { correct_generic_combo } from '@/components/music/lotus';
import { append_nav } from '@/components/page/navigation';
import { bleh_radio } from '@/components/radio/radio';
import { Icon } from '@/components/shared/icon';
import { bleh_users } from '@/components/shared/users';
import { bleh_sponsor_page } from '@/components/sponsor';
import { is_url, useSettings } from '@/page';
import { bleh_albums } from '../album';
import { bleh_artists } from '../artist';
import { auth_page } from '../auth/main';
import { bleh_settings } from '../bleh_settings/bleh_settings';
import { bleh_setup } from '../bleh_setup';
import { bleh_error } from '../error';
import { bleh_events } from '../event';
import { bleh_home, bleh_home_legacy } from '../home';
import { bleh_api } from '../home/api';
import { bleh_auth } from '../home/auth';
import { lastfm_generic_page } from '../home/lastfm_about';
import { bleh_minis } from '../home/minis';
import { mualani } from '../home/mualani';
import { bleh_search } from '../home/search';
import { bleh_inbox } from '../inbox';
import { patch_wiki } from '../music/wiki';
import { bleh_now } from '../now/now';
import { bleh_labs } from '../profile/labs';
import { bleh_profiles } from '../profile/profile';
import { bleh_tags, bleh_tags_large } from '../tag';
import { bleh_tracks } from '../track';
import { pageTitle } from './title';

export function decidePageLoad() {
	if (is_url(urls.setup)) {
		bleh_setup();
	} else if (is_url(urls.sponsor)) {
		bleh_sponsor_page();
	} else if (is_url(urls.api)) {
		bleh_auth();
	} else if (is_url(urls.mualani)) {
		mualani();
	} else if (is_url(urls.now)) {
		bleh_now();
	} else if (is_url(urls.minis)) {
		page.type = 'minis';
		bleh_home();
		bleh_minis();
	} else if (is_url(urls.settings)) {
		page.type = 'bleh_settings';
		bleh_home();
		bleh_settings();
	} else if (is_url(urls.explore_charts) || is_url(urls.geo_charts)) {
		page.type = 'charts';
		bleh_home();
	} else {
		bleh_error();

		if (page.state.error) {
			append_nav();
			pageTitle();
			return;
		}

		if (
			page.type == 'user' ||
			page.type == 'artist' ||
			page.type == 'album' ||
			page.type == 'track'
		) {
			nag_bar();
		}

		if (
			useSettings.get('corrections') ||
			useSettings.get('format_guest_features')
		) {
			if (page.type == 'track' && page.subpage == 'overview') {
				correct_generic_combo('source-album-details');
			}
		}

		if (page.type == 'user') bleh_profiles();
		else if (page.type == 'artist') bleh_artists();
		else if (page.type == 'album') bleh_albums();
		else if (page.type == 'track') bleh_tracks();
		else if (page.type == 'events') bleh_events();
		else if (page.type == 'tag') bleh_tags();
		else if (page.type == 'search') bleh_search();
		else if (page.type == 'inbox') bleh_inbox();
		else if (['home', 'anonymoushome'].includes(page.type)) {
			bleh_home_legacy();
		} else if (
			page.type == 'overview' ||
			page.type == 'recommended' ||
			page.type == 'releases' ||
			page.type == 'bookmarks' ||
			page.type == 'charts' ||
			page.type == 'settings'
		) {
			bleh_home();
		} else if (page.type == 'api') bleh_api();
		else if (page.type == 'labs') bleh_labs();
		else if (page.type == 'auth') auth_page();
		else if (['about', 'features'].includes(page.type))
			lastfm_generic_page();

		shared();
	}
}

function shared() {
	if (
		['user', 'events'].includes(page.type) &&
		[
			'following',
			'followers',
			'neighbours',
			'event_attendance_going',
			'event_attendance_interested',
		].includes(page.subpage)
	) {
		bleh_users();
	}

	if (
		(page.type == 'artist' ||
			page.type == 'album' ||
			page.type == 'track' ||
			page.type == 'tag') &&
		page.subpage == 'overview'
	) {
		patch_wiki();
	}

	if (
		(page.type == 'user' || page.type == 'tag' || page.type == 'events') &&
		(page.subpage == 'overview' || page.subpage == 'event_overview')
	) {
		bleh_radio();
	}

	if (
		(page.type == 'artist' ||
			page.type == 'album' ||
			page.type == 'track') &&
		page.subpage == 'tags_overview'
	) {
		bleh_tags_large();
	}

	if (page.subpage == 'images_overview') {
		const sort_button = page.structure.main!.querySelector(
			'.dropdown-menu-clickable-button',
		) as HTMLButtonElement;
		const sort_menu = page.structure.main!.querySelector(
			'.dropdown-menu-clickable',
		) as HTMLDivElement;

		if (sort_button && sort_menu) {
			page.structure.main!.insertBefore(
				<div className='dropdown-top-wrap'>
					{sort_button}
					{sort_menu}
				</div>,
				page.structure.main!.firstChild,
			);
		}
	}

	if (page.subpage == 'image') {
		const images = page.structure.row!.querySelectorAll('.gallery-image');
		images.forEach((image) => {
			const star = image.querySelector(
				'.gallery-image-preferred-container',
			);
			if (!star) return;

			star.replaceChildren(
				<>
					<Icon />
					{tl(trans.starred)}
				</>,
			);
		});
	}
}
