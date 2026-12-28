/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { html, render } from 'lighterhtml';
import { log } from '@/build/log';
import { page, root } from '@/build/page';
import { tl, trans } from '@/build/trans';
import { dialog, dialog_rm, modal } from '@/components/dialog/dialog';
import { sponsor_list } from '@/build/sponsor';
import { markdown } from '@/components/markdown/markdown';
import { set_storage } from '@/build/tools';
import { sponsor } from '@/components/sponsor';
import tippy from 'tippy.js';
import {
	NewsAction,
	NewsDate,
	NewsPieceBack,
	NewsPieceBack2,
	NewsPieceMain,
	NewsPieces,
	NewsTitle,
} from '@/components/news/news.tsx';
import { createRef } from 'jsx-dom';
import { keys } from './settings/storage';
import { Div } from './jsx/elements';
import { proxy_image } from './markdown/proxy';

export function news() {
	const changelog = localStorage.getItem('bleh_changelog');
	const changelog_expire = new Date(
		localStorage.getItem('bleh_changelog_expire'),
	);

	const current_time = new Date();

	if (!changelog) {
		log('not cached, fetching', 'changelog');
		request_changelog();

		dialog_rm({ id: 'rabbit' });
	} else {
		if (changelog_expire < current_time) request_changelog();
		else open_changelog(JSON.parse(changelog));
	}
}

export function request_changelog(open_after = true) {
	const button = page.state.navigation_menu_news;
	if (button) button.setAttribute('disabled', '');

	const xhr = new XMLHttpRequest();
	const url = `https://katelyynn.github.io/bleh/fm/changelog/changelog.json?${Math.random()}`;
	xhr.open('GET', url, true);

	xhr.onload = function () {
		log(`responded with ${xhr.status}`, 'changelog');

		const api_expire = new Date();

		if (xhr.status != 200) {
			log(
				'request has been cancelled, will request again in 1h',
				'changelog',
			);
			api_expire.setHours(api_expire.getHours() + 1);
		}

		if (xhr.status == 200) {
			if (open_after) {
				try {
					open_changelog(JSON.parse(this.response));

					// save to cache for next page load
					set_storage('bleh_changelog', this.response);
					api_expire.setHours(api_expire.getHours() + 2);
					log(`cached until ${api_expire}`, 'changelog');

					set_storage('bleh_changelog_expire', api_expire);
				} catch (e) {
					console.error(e);
				}
			}
		}

		if (button != null) button.removeAttribute('disabled');
	};

	xhr.send();
}

function open_changelog(changelog) {
	const sponsor_name =
		sponsor_list.related.special.length > 0
			? sponsor_list.related.special[0]
			: 'dressupdarling';
	const newsList = createRef();

	const versions = Object.keys(changelog);

	let focused_version = 0;

	page.state.newsOpen = true;

	modal({
		id: 'news',
		title: tl(trans.news),
		body: <Div class='changelog-list' ref={newsList} />,
		onClose: () => {
			page.state.newsOpen = false;
		},
	});

	let can_go_back = false;
	let can_go_forward = false;

	function tryPrev() {
		if (!can_go_forward) return;

		focused_version++;
		render_update();
	}
	function tryNext() {
		if (!can_go_back) return;

		focused_version--;
		render_update();
	}

	page.state.newsPrev = tryPrev;
	page.state.newsNext = tryNext;

	render_update();

	function render_update() {
		console.info('news', versions, changelog, focused_version);

		const title = versions[focused_version];
		const version = changelog[title];

		can_go_back = focused_version > 0;
		can_go_forward = focused_version < versions.length - 1;

		newsList.current.replaceChildren(
			<>
				<Div class='news-update'>
					<Div
						class={[
							'news-update-body',
							'markdown-body',
							'colourful',
						]}
						data-changelog-type={version.type}
					>
						<Div class='news-update-head'>
							<Div class='news-update-middle'>
								<label
									class={[
										'news-update-label',
										version.type == 'major' &&
											'news-update-label-major',
									]}
								>
									{title}
								</label>
								<h3 class='news-update-name'>{version.name}</h3>
							</Div>
							<Div class='news-update-actions'>
								<NewsAction
									type='prev'
									disabled={!can_go_forward}
									onClick={tryPrev}
								/>
								<NewsAction
									type='next'
									disabled={!can_go_back}
									onClick={tryNext}
								/>
							</Div>
						</Div>
						{version.image && (
							<Div class='news-image'>
								<img
									class='news-image-inner'
									src={proxy_image(version.image)}
								/>
							</Div>
						)}
						{markdown(version.bio, {
							allow_lists: true,
							allow_headers: true,
							starting_header: 5,
						})}
					</Div>
				</Div>
			</>,
		);
	}
}

unsafeWindow._update_local_changelog_cache = (json: object) => {
	set_storage(keys.news, JSON.stringify(json));
};
