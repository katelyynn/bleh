/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { page } from '@/build/page';
import { set_storage } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { dialog_rm, modal } from '@/components/dialog/dialog';
import { Markdown } from '@/components/markdown/markdown';
import { NewsAction } from '@/components/news/news.tsx';
import { createRef } from 'jsx-dom';
import { Div } from './jsx/elements';
import { proxy_image } from './markdown/proxy';
import { keys } from './settings/storage';

interface NewsItem {
	type: 'major' | 'minor';
	name: string;
	image?: string;
	bio: string;
	force: boolean;
}
type News = Record<string, NewsItem>;

export function news() {
	const list = localStorage.getItem(keys.news);
	const changelog_expire = new Date(localStorage.getItem(keys.news_expire));

	const current_time = new Date();

	if (!list) {
		log('not cached, fetching', 'changelog');
		request_changelog();

		dialog_rm({ id: 'rabbit' });
	} else {
		if (changelog_expire < current_time) request_changelog();
		else openNews(JSON.parse(list));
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
					openNews(JSON.parse(this.response));

					// save to cache for next page load
					set_storage(
						keys.news,
						JSON.stringify(JSON.parse(this.response)),
					);
					api_expire.setHours(api_expire.getHours() + 2);
					log(`cached until ${api_expire}`, 'changelog');

					set_storage(keys.news_expire, api_expire);
				} catch (e) {
					console.error(e);
				}
			}
		}

		if (button != null) button.removeAttribute('disabled');
	};

	xhr.send();
}

function openNews(list: News) {
	/*const sponsor_name =
		sponsor_list.related.special.length > 0
			? sponsor_list.related.special[0]
			: 'dressupdarling';*/
	const newsList = createRef();

	const versions = Object.keys(list);

	let focused_version = 0;

	page.state.newsOpen = true;

	modal({
		id: 'news',
		title: tl(trans.news),
		body: <Div className='changelog-list' ref={newsList} />,
		onClose: () => {
			page.state.newsOpen = false;
		},
	});

	let can_go_back = false;
	let can_go_forward = false;

	function tryPrev() {
		if (!can_go_forward) return;

		focused_version++;
		renderUpdate();
	}
	function tryNext() {
		if (!can_go_back) return;

		focused_version--;
		renderUpdate();
	}

	page.state.newsPrev = tryPrev;
	page.state.newsNext = tryNext;

	renderUpdate();

	function renderUpdate() {
		const title = versions[focused_version];
		const version = list[title];

		can_go_back = focused_version > 0;
		can_go_forward = focused_version < versions.length - 1;

		newsList.current.replaceChildren(
			<>
				<Div className='news-update'>
					<Div
						className={[
							'news-update-body',
							'markdown-body',
							'colourful',
						]}
						data-changelog-type={version.type}
					>
						<Div className='news-update-head'>
							<Div className='news-update-middle'>
								<label
									className={[
										'news-update-label',
										version.type == 'major' &&
											'news-update-label-major',
									]}
								>
									{title}
								</label>
								<h3 className='news-update-name'>
									{version.name}
								</h3>
							</Div>
							<Div className='news-update-actions'>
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
							<Div className='news-image'>
								<img
									className='news-image-inner'
									src={proxy_image(version.image)}
								/>
							</Div>
						)}
						<Markdown
							text={version.bio}
							options={{
								allow_lists: true,
								allow_headers: true,
								starting_header: 5,
							}}
						/>
					</Div>
				</Div>
			</>,
		);
	}
}

declare global {
	interface Window {
		updateNews: (json: string) => void;
	}
}

unsafeWindow.updateNews = (json: string) => {
	set_storage(keys.news, JSON.stringify(json));
};
