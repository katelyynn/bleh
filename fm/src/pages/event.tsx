/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { auth, page, root } from '@/build/page';
import { clean_number } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { PageHeader } from '@/components/page/header';
import {
	checkup_page_structure,
	convert_to_toolbar,
} from '@/components/page/structure';
import {
	avatar,
	patch_avatar,
	style_name_from_badge,
} from '@/components/shared/avatar';
import { icons } from '@/components/shared/icon';
import { page_with_users } from '@/components/shared/users';
import { PanelHead } from '@/components/text/head';
import { SocialLink } from '@/components/text/social_link';
import { SubText } from '@/components/text/sub';
import { bleh_home } from '@/pages/home';
import { html } from 'lighterhtml';
import { DateTime } from 'luxon';
import { register_background, update_page } from '../page';

export function bleh_events() {
	if (page.subpage == 'overview') {
		// not an individual event
		bleh_events_home();
		return;
	}

	const is_subpage = page.subpage != 'event_overview';

	// without pro theres two containers
	if (auth.pro) {
		// pro

		page.structure.container =
			document.body.querySelector('.page-content')!;
	} else {
		// not pro

		if (!is_subpage) {
			page.structure.container = document.body.querySelector(
				'.page-content:not(header + .page-content)',
			)!;
		} else {
			page.structure.container =
				document.body.querySelector('.page-content')!;
		}
	}
	page.structure.row = page.structure.container.querySelector('.row')!;
	try {
		page.structure.main = page.structure.row.querySelector('.col-main')!;
		page.structure.side = page.structure.row.querySelector('.col-sidebar')!;
	} catch {
		log('unable to find elements', 'page structure');
	}

	const event_header = document.body.querySelector('header') as HTMLElement;

	checkup_page_structure(is_subpage, event_header);

	if (page.subpage.startsWith('event_edit')) {
		bleh_events_edit();
		return;
	} else if (page.subpage.startsWith('add')) {
		bleh_events_create();
		return;
	}

	page.name = event_header.querySelector('.header-title')!.textContent.trim();
	page.sister = event_header
		.querySelector('.header-title')!
		.textContent.trim();

	//const same_page = is_same_page();

	const redesigned_event_header = (
		<PageHeader icon={icons.events} type='event' name={page.name} />
	);

	const background = document.body.querySelector(
		'.header-background--has-image',
	) as HTMLElement;
	if (background) {
		register_background(
			background.style
				.getPropertyValue('background-image')
				.replace('url("', '')
				.replace('")', ''),
		);
	} else {
		register_background(null);
	}

	page.structure.container.insertBefore(
		redesigned_event_header,
		page.structure.container.firstElementChild,
	);
	event_header.classList.add('legacy-header');

	if (!is_subpage) {
		const header_meta = document.body.querySelector('.header-metadata');
		header_meta.classList.add('profile-header-metadata-legacy');

		// acquire info
		const metadata = header_meta.querySelectorAll(
			'.header-metadata-display',
		);

		let going = 0;
		let maybe = 0;

		metadata.forEach((item, index) => {
			const para = item.querySelector('p');
			if (index == 0) {
				going = clean_number(para.textContent.trim());
			} else if (index == 1) {
				maybe = clean_number(item.textContent.trim());
			}
		});

		// create new
		const side_actions = document.createElement('section');
		side_actions.classList.add('side-actions');

		if (!page.mobile) {
			page.structure.side.insertBefore(
				side_actions,
				page.structure.side.firstElementChild,
			);
		} else {
			page.structure.main.appendChild(side_actions);
		}

		const form = document.body.querySelector('.attendance-control');
		const buttons = form.querySelectorAll('button');
		buttons.forEach((button) => {
			button.classList.add('btn', 'side-action', 'icon-mask');
		});

		side_actions.appendChild(form);

		let main_panel = page.structure.main.querySelector(
			'.event-summary-with-poster',
		);
		if (!main_panel) {
			main_panel = page.structure.main.querySelector('.event-details');
		}

		if (main_panel.parentElement != page.structure.main) {
			main_panel.parentElement.replaceWith(main_panel);
		}

		const date = main_panel.querySelector('[itemprop="startDate"]');
		const details = main_panel.querySelectorAll(
			'[itemprop="location"] > p',
		);

		let address;
		let tel;
		let web;
		let maps;

		details.forEach((detail) => {
			const type =
				detail.classList?.[0]?.replace('event-detail-', '') || '';

			if (type == 'address') {
				address = {
					head: detail.querySelector('[itemprop="name"]')
						?.textContent,
					street: detail.querySelector('[itemprop="streetAddress"]')
						?.textContent,
					locality: detail.querySelector(
						'[itemprop="addressLocality"]',
					)?.textContent,
					postal: detail.querySelector('[itemprop="postalCode"]')
						?.textContent,
					country: detail.querySelector('[itemprop="addressCountry"]')
						?.textContent,
				};
			} else if (type == 'tel') {
				tel = detail.querySelector(
					'[itemprop="telephone"]',
				).textContent;
			} else if (type == 'web') {
				web = detail.querySelector('a').href;
			} else {
				maps = detail.querySelector('a').href;
			}
		});

		const added_by =
			main_panel.querySelector('.event-metadata a')?.textContent;

		const date_object = DateTime.fromISO(date.getAttribute('content'));

		const values = date.querySelectorAll('strong');
		let hour;
		if (values.length > 1) {
			hour = values[1];
		}

		const new_panel = (
			<section className='events-panel'>
				<div className={['metadata-and-wiki-row', 'full-w']}>
					<div className='metadata-column'>
						<div className={['metadata-group', 'primary']}>
							<dt className='catalogue-metadata-heading'>
								{tl(trans.located)}
							</dt>
							<dd
								className={[
									'catalogue-metadata-description',
									'address',
								]}
							>
								<strong>{address.head}</strong>
								<p>
									{address.street
										? `${address.street}${tl(trans.comma)}`
										: ''}
									{address.locality}
								</p>
								<p>
									{address.postal
										? `${address.postal}${tl(trans.comma)}`
										: ''}
									{address.country}
								</p>
							</dd>
						</div>
						<div className={['metadata-group']}>
							<dt className='catalogue-metadata-heading'>
								{tl(trans.date)}
							</dt>
							<dd className={['catalogue-metadata-description']}>
								<strong>
									{date_object.toLocaleString(
										DateTime.DATE_FULL,
									)}
								</strong>
								{hour && <p>{hour.textContent}</p>}
							</dd>
						</div>
						{tel && (
							<div className={['metadata-group']}>
								<dt className='catalogue-metadata-heading'>
									{tl(trans.contact)}
								</dt>
								<dd className={['catalogue-metadata-description']}>
									<p>{tel}</p>
								</dd>
							</div>
						)}
					</div>
				</div>
				<div className='metadata-row'>
					<div className='metadata-group'>
						<SubText className='music-small-header'>
							{tl(trans.find_on)}
						</SubText>
						<div className='music-links'>
							{web && (
								<SocialLink href={web}>
									{address.head}
								</SocialLink>
							)}
							{maps && (
								<SocialLink href={maps}>
									{tl(trans.show_on_map)}
								</SocialLink>
							)}
						</div>
					</div>
				</div>
			</section>
		);
		main_panel.replaceWith(new_panel);

		if (added_by) {
			page.structure.side.appendChild(html.node`
                <section>
                    <p class="card-tip">${{
						html: tl(trans.added_by, {
							u: `<a class="mention" href="${root}user/${added_by}">@${added_by}</a>`,
						}),
					}}</p>
                </section>
            `);
		}

		// edit button
		const edit_button = main_panel.querySelector(
			'.event-metadata + .event-metadata a',
		);
		if (edit_button) {
			edit_button.classList.add('btn', 'side-action', 'icon-mask');
			edit_button.setAttribute('data-type', 'edit');
			side_actions.appendChild(edit_button);
		}

		// move poster
		const poster = main_panel.querySelector(
			'.event-poster-preview',
		) as HTMLImageElement;
		if (poster) {
			const src = poster.getAttribute('src');

			poster.setAttribute('src', avatar(src, 'ar0'));

			side_actions.after(
				<section className='poster-panel'>
					<PanelHead icon={icons.image}>
						{tl(trans.artwork)}
					</PanelHead>
					<div className='event-poster-inner'>
						{poster}
						<a
							className='link-block-cover-link'
							href={avatar(src, 'ar0')}
							target='_blank'
						/>
					</div>
				</section>,
			);
		}

		// attendees
		const users = page.structure.main.querySelectorAll(
			'.attendee-summary-user-inner-wrap',
		);
		users.forEach((user) => {
			const avatar = user.querySelector('.attendee-summary-user-avatar');
			const name = user.querySelector('.attendee-summary-user-link');

			const badge = patch_avatar(avatar, name.textContent, 'event');

			if (badge) {
				style_name_from_badge(name, badge);
			}
		});

		// cancelled
		const cancelled = page.structure.main!.querySelector(
			'.event-status--cancelled',
		);
		if (cancelled) {
			page.structure.main.removeChild(cancelled);

			page.structure.main.insertBefore(
				html.node`
                <section class="cta first colourful error">
                    <strong>${tl(trans.event_cancelled)}</strong>
                </section>
            `,
				page.structure.main.firstElementChild,
			);
		}
	} else {
		if (
			page.subpage == 'event_attendance_going' ||
			page.subpage == 'event_attendance_interested'
		) {
			convert_to_toolbar();

			page_with_users();
		}
	}

	log('status is', 'page', 'info', page);
	update_page();
}

function bleh_events_manage() {
	page.structure.container = document.body.querySelector('.page-content');
	try {
		page.structure.row = page.structure.container.querySelector('.row');
		page.structure.main = page.structure.row.querySelector('.col-main');
		page.structure.side = page.structure.row.querySelector('.col-sidebar');
	} catch (e) {
		log('unable to find elements', 'page structure');
	}

	const content_top = document.body.querySelector('.content-top');
	const header_text = content_top.querySelector(
		'.content-top-header',
	).textContent;

	checkup_page_structure(false, content_top);
	log('status is', 'page', 'info', page);
	update_page();

	register_background(auth.avatar);

	page.structure.nav.classList.add('navlist--more');

	const edit_header = document.createElement('section');
	edit_header.classList.add(
		'redesigned-header',
		'event-manage-header',
		'no-background',
	);
	edit_header.innerHTML = `
        <div class="tag-side">
            <div class="tag-icon event-icon"></div>
        </div>
        <div class="info-side">
            <div class="sub-text">${tl(trans.event)}</div>
            <h1>${header_text}</h1>
        </div>
    `;

	page.structure.container.insertBefore(
		edit_header,
		page.structure.container.firstElementChild,
	);
}

function bleh_events_create() {
	bleh_events_manage();
}

function bleh_events_edit() {
	bleh_events_manage();

	const back = document.body.querySelector('.content-top-back-link a');
	const nav = page.structure.nav.querySelector('ul');

	nav.insertBefore(
		html.node`
        <li class="navlist-item secondary-nav-item secondary-nav-item--back">
            <a class="secondary-nav-item-link" href="${back.getAttribute(
				'href',
			)}">
                ${tl(trans.back)}
            </a>
        </li>
    `,
		nav.firstElementChild,
	);
}

function bleh_events_home() {
	page.subpage = 'home';

	bleh_home();

	const filters = page.structure.container.querySelector('.events-filters');
	const panel = page.structure.main.querySelector('section');

	filters.classList = 'view-buttons';

	const buttons = filters.querySelectorAll('.events-filter > button');
	buttons.forEach((button) => {
		button.classList.add('btn', 'view-item');

		if (button.classList.contains('disclose-trigger')) {
			button.classList.remove('disclose-trigger');
			button.classList.add('select-button');
		}
	});

	panel.insertBefore(filters, panel.firstElementChild);

	page.structure.side.innerHTML = `
        <section class="side-actions">
            <a class="btn side-action add-button icon-mask" href="${root}events/add?reset=true">
                ${tl(trans.create_new_event)}
            </a>
        </section>
    `;
}
