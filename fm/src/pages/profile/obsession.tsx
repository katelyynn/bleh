/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { auth, page, root } from '@/build/page';
import { romanise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { Separator } from '@/components/divider/separator';
import { hoshino } from '@/components/music/hoshino';
import { correct_artist, name_includes } from '@/components/music/lotus';
import { SmartArtist, SmartTitle } from '@/components/music/smart_title';
import { colourFromImage } from '@/components/page/colour';
import {
	PageHeader,
	PageHeaderArtist,
	PageHeaderTitle,
} from '@/components/page/header';
import { checkup_page_structure } from '@/components/page/structure';
import { avatar, patch_avatar } from '@/components/shared/avatar';
import { Icon, icon, icons } from '@/components/shared/icon';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips';
import { PanelHead } from '@/components/text/head.tsx';
import { Mention } from '@/components/text/mention';
import { PanelTop, SeeMore, ViewButtons } from '@/components/text/see_more.tsx';
import { SubText } from '@/components/text/sub';
import { IconLabel } from '@/components/text/text';
import { register_background, update_page } from '@/page';
import { useSettings } from '@/page.tsx';
import { createRef } from 'jsx-dom';
import { html } from 'lighterhtml';
import tippy from 'tippy.js';

export function bleh_obsession() {
	const obsession_container = document.querySelector('.obsession-container');
	if (!obsession_container) return;

	page.structure.container = document.body.querySelector(
		'.page-content:not(.obsession-container .page-content)',
	);
	try {
		page.structure.row = page.structure.container.querySelector('.row');
		page.structure.main = page.structure.row.querySelector('.col-main');
		page.structure.side = page.structure.row.querySelector('.col-sidebar');
	} catch {
		log('unable to find elements', 'page structure');
	}

	const content_top = document.body.querySelector('.content-top');

	checkup_page_structure(false, content_top);
	log('status is', 'page', 'info', page);
	update_page();

	page.structure.container.classList.add('has-cards-view');
	page.structure.content.classList.add('cards-view', 'obsession-view');

	let background = obsession_container.querySelector(
		'.obsession-background-inner',
	);
	background = background.style
		.getPropertyValue('background-image')
		.replace('url("', '')
		.replace('")', '');

	if (!background.endsWith('/4128a6eb29f94943c9d206c08e625904.jpg')) {
		register_background(background);

		colourFromImage(
			(
				<img src={avatar(background, 'avatar300s')} />
			) as HTMLImageElement,
			true,
		);
	} else {
		register_background('');
	}

	const track_title = obsession_container.querySelector(
		'.obsession-meta-track',
	);
	const track_artist = obsession_container.querySelector(
		'.obsession-meta-artist',
	);
	const scrobbles = obsession_container.querySelector(
		'.obsession-meta-scrobbles',
	);
	const scrobblesLink = scrobbles.firstElementChild as HTMLAnchorElement;

	const link = track_title.querySelector('a').getAttribute('href');

	// correct artist
	const artist_name = track_artist.querySelector('a');

	const name = <a href={link} />;
	const artist = (
		<span>
			<a className='header-new-crumb'>
				{romanise(correct_artist(artist_name.textContent.trim()))}
			</a>
		</span>
	);

	if (useSettings.get('format_guest_features')) {
		const formatted = name_includes(
			track_title.textContent.trim(),
			artist_name.textContent.trim(),
		);

		//page.corrected = formatted.corrected_title;

		// combine
		name.classList.add('smart-title');
		name.replaceChildren(
			<SmartTitle
				title={formatted.song_title}
				tags={formatted.song_tags}
			/>,
		);

		artist.classList.add('smart-artist');
		artist.replaceChildren(
			<SmartArtist
				artist={formatted.song_artist}
				guests={formatted.song_guests}
				className='header-new-crumb'
			/>,
		);
	}

	const track_header = (
		<PageHeader type='obsession'>
			<PageHeaderTitle>
				<h1 className={['header-new-title', 'page-header-title']}>
					{name}
				</h1>
			</PageHeaderTitle>
			<PageHeaderArtist type='track'>{artist}</PageHeaderArtist>
		</PageHeader>
	);

	page.structure.container.insertBefore(
		track_header,
		page.structure.container.firstElementChild,
	);

	const video = obsession_container.querySelector(
		'.obsession-video-container',
	);
	if (video) track_header.after(video);

	// remove quotations
	const obsession_reason =
		obsession_container.querySelector('.obsession-reason');
	if (obsession_reason) {
		const obsession_reason_text = obsession_reason.textContent;
		obsession_reason.textContent = obsession_reason_text
			.trim()
			.substr(1)
			.slice(0, -1);
	}

	const obsession_author = document.querySelector(
		'.obsession-details-intro a',
	).textContent;
	const obsession_avatar = document.querySelector(
		'.obsession-details-intro-avatar-wrap .avatar',
	) as HTMLElement;

	page.name = obsession_author;

	const date = obsession_container.querySelector(
		'.obsession-details-date-short',
	);

	const first = obsession_container.querySelector('.obsession-first');
	const firstStar = createRef();

	const quote = (
		<section className={['obsession-quote', 'sour']}>
			{first && (
				<div
					className={[
						'grid-item-icon',
						'grid-item-icon-first',
						'colourful',
						'obsession-first-icon',
					]}
					ref={firstStar}
				>
					<Icon name={icons.star} />
				</div>
			)}
			{obsession_reason ? (
				<div className='quote'>
					{obsession_reason.textContent.trim()}
				</div>
			) : (
				<div className={['quote', 'no-quote']}>...</div>
			)}
			<SubText flex>
				<div className='obsession-author'>
					{obsession_avatar}
					<strong className='name'>{obsession_author}</strong>
					<a
						className={[
							'link-block-cover-link',
							'obsession-author-link',
						]}
						href={`${root}user/${obsession_author}`}
					/>
				</div>
				{scrobbles && (
					<SeeMore
						iconPlacement='left'
						icon={icons.play}
						href={scrobblesLink.getAttribute('href')}
					>
						{scrobbles.textContent.trim()}
					</SeeMore>
				)}
				<div className='obsession-date'>{date.textContent}</div>
			</SubText>
		</section>
	);

	if (firstStar.current) {
		hover_tooltip(
			firstStar.current,
			<Tooltip>{tl(trans.obsession_first)}</Tooltip>,
		);
	}

	const manage = obsession_container.querySelector('form');
	if (manage) {
		quote.appendChild(manage);

		const trash = quote.querySelector('button');
		trash.classList.add(
			'see-more',
			'left-icon',
			'danger-subtle',
			'colourful',
		);
		trash.replaceChildren(
			<IconLabel icon={icons.trash}>
				{tl(trans.delete_obsession)}
			</IconLabel>,
		);
	}

	page.structure.main.insertBefore(
		quote,
		page.structure.main.firstElementChild,
	);

	const author = quote.querySelector('.obsession-author');
	const badge = patch_avatar(
		obsession_avatar,
		obsession_author,
		'',
		author,
		'bottom',
	);

	// TODO: probably broken, reference ListenBoardItem
	if (badge.type) {
		author.classList.add('colourful');
		author.classList.add(
			`user-status--bleh-${badge.type}`,
			`user-status--bleh-user-${obsession_author}`,
		);
	}

	const related = <section className={['obsession-related', 'sour']} />;

	const other_tracks = document.body.querySelector('.other-obsessions');

	if (other_tracks) {
		related.appendChild(
			<PanelHead icon={icons.profile}>
				{tl(trans.others_from_profile, {
					user: <Mention user={obsession_author} />,
				})}
			</PanelHead>,
		);

		const see_more = other_tracks.nextElementSibling;

		related.appendChild(other_tracks);

		if (see_more) {
			const more = document.createElement('div');
			more.classList.add('more-link-fullwidth-right');
			more.appendChild(see_more.querySelector('a'));
			related.appendChild(more);
		}
	}

	const shared_users = document.body.querySelector('.fellow-obsessors');

	if (shared_users) {
		if (other_tracks) {
			related.appendChild(<Separator />);
		}

		related.appendChild(
			<PanelHead icon={icons.users}>
				{tl(trans.shared_with_others)}
			</PanelHead>,
		);

		const users = shared_users.querySelectorAll('.avatar');
		users.forEach((user) => {
			const name = user.querySelector('img').getAttribute('alt');
			patch_avatar(user, name);
		});

		related.appendChild(shared_users);
	}

	quote.after(related);

	const pages = obsession_container.querySelector('.obsession-pagination');
	if (pages) {
		page.structure.container.appendChild(pages);

		const links = pages.querySelectorAll('a');
		links.forEach((link) => {
			link.classList.add('obsession-pagination-link');
		});
	}
}

export function obsession_list() {
	const section_controls =
		page.structure.container!.querySelector('.section-controls');

	let play: HTMLButtonElement | undefined;
	let count = '0';

	if (section_controls) {
		section_controls.classList.add('legacy-section-controls');

		play = section_controls.querySelector(
			'.obsession-history-play-all',
		) as HTMLButtonElement;

		if (play) {
			play.classList = 'blend-v2-btn left-icon';
			play.insertBefore(<Icon name={icons.play} />, play.firstChild);
		}

		const header = section_controls.querySelector('.content-top-header');

		const count_text = header.textContent.trim() || '';
		const chr = count_text.indexOf('(');

		if (chr != -1) {
			count = count_text.substring(chr).replace('(', '').replace(')', '');
		}
	}

	page.structure.nav!.querySelector('.secondary-nav-item--obsessions > a')!
		.appendChild(html.node`
        <div class="new-badge count-badge">${count}</div>
    `);

	const new_panel = (
		<section className='obsessions-panel'>
			<PanelTop>
				<PanelHead top icon={icons.obsessions}>
					{tl(trans.obsessions)}
				</PanelHead>
				{page.name == auth.name && (
					<ViewButtons accompany>
						<SeeMore
							blend
							icon={icons.plus}
							iconPlacement='left'
							href={`${root}user/${auth.name}/obsessions/set`}
						>
							{tl(trans.new)}
						</SeeMore>
					</ViewButtons>
				)}
				{play && <ViewButtons>{play}</ViewButtons>}
			</PanelTop>
		</section>
	);
	page.structure.main!.appendChild(new_panel);

	//

	const grid = document.createElement('ol');
	grid.classList.add('grid-items', 'grid-items--numbered', 'obsessions-grid');

	const items = page.structure.container!.querySelectorAll(
		'.obsession-history-item',
	);
	items.forEach((item) => {
		let link = item.querySelector('.obsession-history-item-heading-link');

		let artist = item.querySelector('.obsession-history-item-artist a');
		const artist_link = artist.getAttribute('href');
		artist = artist.textContent.trim();

		const title = link.textContent.trim();
		link = link.getAttribute('href');
		const date = item
			.querySelector('.obsession-history-item-date')
			.textContent.trim();

		const bg = item
			.querySelector('.obsession-history-item-background')
			.style.getPropertyValue('background-image')
			.trim();
		const cover_substr = bg.indexOf('url');
		const cover = html.node`
            <img
            src=${bg
				.substring(cover_substr)
				.replace('url("', '')
				.replace('")', '')
				.trim()}
            alt=${title} loading="lazy">
        `;

		hoshino(cover, title, artist);

		const obsession_is_first =
			item.querySelector('.obsession-first') != null;

		const grid_item = html.node`
            <li class="grid-items-item obsessions-item ${
				obsession_is_first ? 'first' : ''
			}">
                ${
					obsession_is_first
						? html.node`
                    <div class="grid-item-icon grid-item-icon-first colourful">
                        ${icon({ name: icons.star })}
                    </div>
                `
						: ''
				}
                <div class="grid-items-cover-image">
                    <div class="grid-items-cover-image-image ${
						cover.src.endsWith(
							'4128a6eb29f94943c9d206c08e625904.jpg',
						)
							? 'grid-items-cover-default'
							: ''
					}">
                        ${cover}
                    </div>
                    <div class="grid-items-item-details">
                        <p class="grid-items-item-main-text">
                            <a class="link-block-target" href="${link}" title="${title}">
                                ${title}
                            </a>
                        </p>
                        <p class="grid-items-item-aux-text obsessions-item-aux">
                            <a class="grid-items-item-aux-block" href="${artist_link}">
                                ${artist}
                            </a>
                            <a class="obsessions-item-date" href="${link}">
                                ${date}
                            </a>
                        </p>
                    </div>
                    <a class="link-block-cover-link" href="${link}" tabindex="-1" aria-hidden="true"></a>
                </div>
            </li>
        `;

		if (obsession_is_first) {
			tippy(grid_item, {
				content: tl(trans.obsession_first),
			});
		}

		grid.appendChild(grid_item);
	});

	new_panel.appendChild(grid);

	const no_data = page.structure.container!.querySelector(
		'.no-data-message--obsession-history',
	);
	if (no_data) new_panel.appendChild(no_data);

	const pagination = page.structure.container!.querySelector('.pagination');
	if (pagination) new_panel.appendChild(pagination);
}
