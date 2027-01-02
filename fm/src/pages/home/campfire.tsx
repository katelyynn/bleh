/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { settings } from '@/build/config';
import { auth, page, root } from '@/build/page';
import { lazy, romanise, sanitise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { SideAction, SideActions } from '@/components/button/side';
import { CampfireItem } from '@/components/campfire/item';
import { Separator } from '@/components/divider/separator';
import { Input } from '@/components/input/input';
import { MenuContents } from '@/components/menu/menu';
import {
	correct_artist,
	correct_item_by_artist,
	name_includes,
	smart_artists,
	smart_title,
} from '@/components/music/lotus';
import { redirect } from '@/components/music/music';
import { SmartArtist, SmartTitle } from '@/components/music/smart_title';
import { MenuCheckbox } from '@/components/settings/provider/menu/checkbox';
import { UnderConstruction } from '@/components/shared/construction.tsx';
import { Icon, icon, icons } from '@/components/shared/icon';
import { is_sponsor, sponsor } from '@/components/sponsor';
import { PanelHead } from '@/components/text/head';
import { SeeMore, ViewButtons } from '@/components/text/see_more';
import { useSettings } from '@/page.tsx';
import { createRef, ReactNode } from 'jsx-dom';
import { html, render } from 'lighterhtml';
import { DateTime } from 'luxon';
import { load_recent_tracks } from '../home';
import {
	load_profile_cache_externally,
	open_starred_friend_window,
} from '../profile/profile';

interface album {
	image: string;
	title: string;
	artist: string;
	plays: string;
	corrected_title: string;
	corrected_artist: string;
}

export function campfire() {
	let previous_index = 0;
	let max_index = 0;
	const itemsContainer = createRef();
	const itemDetails = createRef();
	const background = createRef();

	let visual_index = 0;
	let real_index = 0;
	let is_wrapping = false;

	const top = createRef();

	const container = (
		<div className='campfire-panels'>
			<div className={['campfire-bg', 'current']} ref={background} />
			<div className='campfire-panel-main'>
				<div className='campfire' ref={top}>
					<div className='campfire-intro'>
						<div className='campfire-intro-span' />
						<h2 className='music-section-heading'>
							{tl(trans.your_recent_30_days)}
						</h2>
						<div className='campfire-intro-span'>
							<ViewButtons>
								<SeeMore
									blend
									iconPlacement='left'
									icon={icons.settings}
									opens={
										<MenuContents>
											<MenuCheckbox bind='campfire_minimise' />
										</MenuContents>
									}
								>
									{tl(trans.settings)}
								</SeeMore>
							</ViewButtons>
						</div>
					</div>
					<div className='campfire-items' ref={itemsContainer} />
					<div className='campfire-details' ref={itemDetails} />
				</div>
			</div>
		</div>
	);

	page.structure.side.appendChild(
		<SideActions>
			<SideAction type='profile' href={`${root}user/${auth.name}`}>
				{tl(trans.profile)}
			</SideAction>
			<SideAction
				type='library'
				href={`${root}user/${auth.name}/library`}
			>
				{tl(trans.library)}
			</SideAction>
			<SideAction
				type='friends'
				href={`${root}user/${auth.name}/friends`}
			>
				{tl(trans.friends)}
			</SideAction>
			<SideAction
				type='shouts'
				href={`${root}user/${auth.name}/shoutbox`}
			>
				{tl(trans.shouts)}
			</SideAction>
		</SideActions>,
	);

	const wrapper = <div className='campfire-wrapper' />;

	page.structure.main!.insertBefore(wrapper, page.structure.main.firstChild);

	wrapper.appendChild(container);

	campfire_extended();
	campfire_cta(container);

	page.structure.side.appendChild(
		<>
			<Separator />
			<section className='home-search'>
				<PanelHead icon={icons.search}>{tl(trans.search)}</PanelHead>
				<Input
					search
					placeholder={tl(trans.search_for_anything) as string}
					onSubmit={(v) => {
						window.location.href = `${root}search?q=${v}`;
					}}
				/>
			</section>
		</>,
	);

	const albums: album[] = [];
	const album_elements: { elem: HTMLElement; index: number }[] = [];

	function open() {
		fetch(
			`${root}user/${auth.name}/library/albums?date_preset=LAST_30_DAYS&page=1&ajax=1`,
		)
			.then(function (response) {
				console.log('returned', response, response.text);

				return response.text();
			})
			.then(function (dom) {
				const doc = new DOMParser().parseFromString(dom, 'text/html');
				console.log('DOC', doc);

				const items = doc.querySelectorAll('.chartlist-row');
				items.forEach((item) => {
					const image = item.querySelector('.cover-art > img').src;
					const title = item.querySelector(
						'.chartlist-name > a',
					).textContent;
					const artist = item.querySelector(
						'.chartlist-artist > a',
					).textContent;
					const plays = item
						.querySelector('.chartlist-count-bar-slug')
						.getAttribute('data-stat-value');

					const corrected_title = romanise(
						correct_item_by_artist(title, artist),
					);
					const corrected_artist = romanise(correct_artist(artist));

					albums.push({
						image: image.replace('/64s/', '/500x500/'),
						title,
						artist,
						plays,
						corrected_title,
						corrected_artist,
					});
				});

				max_index = albums.length - 1;

				visual_index = max_index + 1;
				real_index = 0;

				itemsContainer.current.style.setProperty(
					'--max-index',
					max_index.toString(),
				);

				const cloned_albums = [...albums, ...albums, ...albums];

				itemsContainer.current.replaceChildren(
					<>
						{cloned_albums.map((album, i) => {
							const item_index =
								((i % albums.length) + albums.length) %
								albums.length;

							const elem = (
								<CampfireItem
									art={album.image}
									name={album.corrected_title}
									index={i}
									onClick={() => {
										if (is_wrapping) return;

										if (item_index != real_index) {
											let diff = item_index - real_index;
											if (diff > (max_index + 1) / 2) {
												diff -= max_index + 1;
											} else if (
												diff <
												-(max_index + 1) / 2
											) {
												diff += max_index + 1;
											}

											set_index(visual_index + diff);
										}
									}}
								/>
							) as HTMLElement;

							album_elements.push({ elem, index: item_index });

							return elem;
						})}
					</>,
				);

				let timeout: NodeJS.Timeout;
				top.current.addEventListener(
					'wheel',
					(e) => {
						e.preventDefault();
						if (timeout) return;
						//console.error('wheel', e);

						timeout = setTimeout(() => {
							timeout = null;
						}, 20);

						const delta =
							Math.abs(e.deltaX) > Math.abs(e.deltaY)
								? e.deltaX
								: e.deltaY;

						const direction = Math.sign(delta);

						if (direction == 0) return;

						set_index(visual_index + direction);
					},
					{ passive: false },
				);

				set_index(visual_index);
			});
	}

	if (useSettings.get('campfire_minimise')) {
		itemsContainer.current.replaceChildren(
			<div
				className='campfire-stub'
				onClick={() => {
					itemsContainer.current.innerHTML = '';
					open();
				}}
			>
				<Icon name={icons.mouse} />
				<p className='campfire-stub-text'>{tl(trans.click_to_view)}</p>
			</div>,
		);
	} else {
		open();
	}

	function set_index(index: number) {
		if (is_wrapping) return;

		real_index = ((index % albums.length) + albums.length) % albums.length;

		previous_index = visual_index;
		visual_index = index;

		itemsContainer.current.style.setProperty(
			'--selected-index',
			visual_index.toString(),
		);

		album_elements.forEach(({ elem, index: i }) => {
			elem.setAttribute('aria-checked', (i == real_index).toString());

			let dist = i - real_index;

			if (dist > (max_index + 1) / 2) dist -= max_index + 1;
			else if (dist < -(max_index + 1) / 2) dist += max_index + 1;

			if (dist > 5) dist = 5;
			else if (dist < -5) dist = -5;

			elem.style.setProperty('--proximity', dist.toString());
			elem.setAttribute('data-proximity', dist.toString());
		});

		if (visual_index <= max_index || visual_index >= max_index * 2 + 2) {
			is_wrapping = true;

			setTimeout(() => {
				itemsContainer.current.style.setProperty('--trans-toggle', '0');

				visual_index = real_index + max_index + 1;
				itemsContainer.current.style.setProperty(
					'--selected-index',
					visual_index.toString(),
				);

				void itemsContainer.current.offsetWidth;

				itemsContainer.current.style.setProperty('--trans-toggle', '1');
				is_wrapping = false;
			}, 500);
		}

		const album = albums[real_index];

		background.current.style.setProperty(
			'background-image',
			`url(${album.image})`,
		);

		console.info('album', album);

		let formatted_title: ReactNode = album.corrected_title;
		let formatted_artist: ReactNode = album.corrected_artist;

		if (useSettings.get('format_guest_features')) {
			const formatted = name_includes(album.title, album.artist);

			formatted_title = (
				<SmartTitle
					title={formatted.song_title}
					tags={formatted.song_tags}
				/>
			);
			formatted_artist = (
				<SmartArtist
					artist={formatted.song_artist}
					guests={formatted.song_guests}
				/>
			);
		}

		itemDetails.current.replaceChildren(
			<>
				<a
					className={['campfire-title', 'smart-title']}
					href={`${root}music/${sanitise(album.artist)}/${sanitise(album.title)}`}
					target='_blank'
				>
					{formatted_title}
				</a>
				<span className={['campfire-artist', 'smart-artist']}>
					{useSettings.get('format_guest_features') ? (
						formatted_artist
					) : (
						<a
							href={`${root}music/${redirect()}${sanitise(album.artist)}`}
							target='_blank'
						>
							{album.corrected_artist}
						</a>
					)}
				</span>
				<div className='campfire-plays'>
					{tl(trans.count_plays, { c: album.plays.toLocaleString() })}
				</div>
			</>,
		);
	}
}

function campfire_extended() {
	const friends = settings.friends as string[];

	let summary;

	// TODO: replace
	page.structure.side.appendChild(html.node`
        <section class="friends-panel">
            <h2>${tl(trans.scrobbling_now)}</h2>
            ${
				friends.length > 0
					? html.node`
                <div class="friends">
                  ${campfire_friend(auth.name, true)}
                  ${friends.map((friend: string) => campfire_friend(friend))}
                </div>
            `
					: html.node`
                <div class="friends">
                  ${campfire_friend(auth.name, true)}
                </div>
                <div class="placeholder-block">
                  <div class="placeholder-head">ദ്ദി◝ ⩊ ◜.ᐟ</div>
                  <div class="placeholder-summary" ref=${(el) =>
						(summary = el)}>${{
						html: tl(trans.better_with_friends, {
							a: `<a>`,
							'/a': '</a>',
						}),
					}}</div>
                </div>
            `
			}
        </section>
    `);

	if (summary) {
		const link = summary.querySelector('a');
		if (!link) return;

		link.onclick = () => {
			open_starred_friend_window();
		};
	}
}

function campfire_friend(friend: string, own = false) {
	let track_info: HTMLElement;
	let user_avatar: HTMLElement;
	let user_name: HTMLElement;
	let track_time: HTMLElement;

	const elem = html.node`
        <div class="user friend hidden-user" data-live="false" data-own=${own}>
          <div class="user-avatar avatar" ref=${(el) => (user_avatar = el)}>
              <div class="bleh-icon loading-spinner" />
          </div>
            <div class="user-info">
                <div class="user-name">
                    <a class="user-name-inner" href="${root}user/${friend}" ref=${(
						el,
					) => (user_name = el)}>@${friend}</a>
                    <span class="track-time icon-mask" ref=${(el) =>
						(track_time = el)} />
                </div>
                <div class="user-about track" ref=${(el) => (track_info = el)}>
                  <div class="status">
                      <div class="status-image smaller" />
                  </div>
                </div>
            </div>
        </div>
    `;

	lazy(elem, () => {
		load_profile_cache_externally(friend).then((cache) => {
			render(
				user_avatar,
				html`
					<img
						src=${own ? auth.avatar : cache.avatar}
						alt=${friend}
					/>
				`,
			);

			if (cache.username) {
				user_name.textContent = cache.username;
			}

			load_recent_tracks(friend).then((tracks) => {
				const item = tracks[0];

				if (item) {
					let sister = item.sister;
					let name = item.name;

					if (useSettings.get('format_guest_features')) {
						const formatted = name_includes(name, sister);

						name = html.node`${smart_title(
							formatted.song_title,
							formatted.song_tags,
						)}`;
						sister = html.node`${smart_artists(
							formatted.song_artist,
							formatted.song_guests,
						)}`;
					} else if (useSettings.get('corrections')) {
						sister = romanise(correct_artist(item.sister));
						name = romanise(
							correct_item_by_artist(item.name, item.sister),
						);
					}

					const valid = is_sponsor(friend);

					if (cache.username && valid) {
						render(
							user_name,
							html`
								<strong class="username-combo">
									<span class="username-custom"
										>${cache.username}</span
									>
									<span class="username-original">
										<span class="at">@</span>${friend}
									</span>
								</strong>
							`,
						);
					} else {
						render(
							user_name,
							html`
								<strong
									><span class="at">@</span>${friend}</strong
								>
							`,
						);
					}

					if (!item.live) {
						track_time.textContent = DateTime.fromSeconds(
							item.time,
						).toRelative();
					} else {
						elem.classList.remove('hidden-user');
						track_time.textContent = tl(trans.scrobbling_now);
						track_time.setAttribute('data-live', 'true');

						elem.setAttribute('data-live', 'true');
					}

					render(
						track_info,
						html`
							<div class="status">
								<div
									class="status-image smaller"
									data-live=${item.live}
								>
									<img src=${item.avatar} alt=${name} />
								</div>
								<div class="status-info">
									<strong
										class="status-text status-title smaller"
										><a
											class="smart-title"
											href="${root}music/${redirect()}${sanitise(
												item.sister,
											)}/_/${sanitise(item.name)}"
											>${name}</a
										></strong
									>
									<p
										class="status-text status-artist smaller"
									>
										<span class="artist">${sister}</span>
									</p>
								</div>
							</div>
						`,
					);
				}
			});
		});
	});

	return elem;
}

function get_loop_index(index: number, selected: number, max: number): number {
	let diff = index - selected;

	if (diff > (max + 1) / 2) diff -= max + 1;
	else if (diff < -(max + 1) / 2) diff += max + 1;

	return diff;
}

function campfire_cta(container: Element) {
	const cta = html.node`
        <div class="campfire-cta">
            <a class="btn campfire-cta-btn" href="${root}bleh/minis/collage?type=albums&timeframe=date_preset=LAST_30_DAYS">
                <div class="campfire-cta-icon colourful">
                    ${icon({ name: icons.collage })}
                </div>
                <div class="campfire-cta-text">
                    <strong class="campfire-cta-text-head">${tl(
						trans.collage_cta.name,
					)}</strong>
                    <p class="campfire-cta-text-sub">${tl(
						trans.collage_cta.body,
					)}</p>
                </div>
            </a>
            <a class="btn campfire-cta-btn" href="${root}bleh/minis/compare">
                <div class="campfire-cta-icon colourful">
                    ${icon({ name: icons.compare })}
                </div>
                <div class="campfire-cta-text">
                    <strong class="campfire-cta-text-head">${tl(
						trans.compare_cta.name,
					)}</strong>
                    <p class="campfire-cta-text-sub">${tl(
						trans.compare_cta.body,
					)}</p>
                </div>
            </a>
            <button class="btn campfire-cta-btn" onclick=${() => sponsor()}>
                <div class="campfire-cta-icon colourful sponsor">
                    ${icon({ name: icons.sponsor })}
                </div>
                <div class="campfire-cta-text">
                    <strong class="campfire-cta-text-head">${tl(
						trans.sponsor,
					)}</strong>
                    <p class="campfire-cta-text-sub">${tl(
						trans.sponsor_cta.body,
					)}</p>
                </div>
            </button>
        </div>
    `;
	container.after(cta);

	cta.after(<UnderConstruction />);
}
