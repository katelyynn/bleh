/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { settings } from '@/build/config';
import { log } from '@/build/log';
import { auth, page, root } from '@/build/page';
import { sponsor_list } from '@/build/sponsor';
import { copy, romanise, sanitise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { ff } from '@/components/settings/sku';
import { correct_artist } from '@/components/music/lotus';
import { html, render } from 'lighterhtml';
import { sponsor } from '@/components/sponsor';
import { redirect } from '@/components/music/music';
import tippy from 'tippy.js';
import { register_menu } from '@/components/menu';
import { notify } from '@/components/dialog/notify';
import { dialog, dialog_rm } from '@/components/dialog/dialog';
import { save_setting } from '@/components/settings/settings';
import { manage_user } from '@/components/profile/manage_user';
import { queue_popup } from '@/components/dialog/popup';
import { avatar } from '../shared/avatar';
import { profileTaste, ProfileTaste, taste_artist, TasteArtist } from './taste';
import { beta_indicator, new_indicator } from '../shared/indicator';
import { useSettings } from '@/page.tsx';
import { Button } from '@/components/button/button.tsx';
import { ReactElement } from 'jsx-dom';
import { LoadingData } from '@/components/loading/loading.tsx';
import { MenuContents } from '@/components/menu/menu.tsx';
import { SubText } from '@/components/text/sub.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { SideActions } from '@/components/button/side.tsx';

export function redesign_profile_header(
	is_own_profile: boolean,
	is_following: boolean,
) {
	if (!auth.name) return;

	const refresh = ff('header_refresh');

	const is_sponsor_host = page.name == sponsor_list.related.account_name;

	const base_header = document.body.querySelector('.header-info-secondary');
	if (!base_header) return;

	// taste
	let taste: profileTaste = '';
	let taste_percentage = '';
	const taste_artists: string[] = [];
	let taste_formal = 'NONE';

	if (!is_own_profile && !is_sponsor_host) {
		const taste_meter = base_header.querySelector('.tasteometer');

		if (taste_meter) {
			taste = taste_meter.classList[1].replace('tasteometer-compat-', '') as profileTaste;

			const artists = taste_meter.querySelectorAll('a');
			artists.forEach((artist) => {
				taste_artists.push(
					romanise(correct_artist(artist.getAttribute('title'))),
				);
			});

			taste_formal = taste_meter.querySelector(
				'span.tasteometer-compat-colour',
			)!.textContent;

			taste_percentage = taste_meter
				.querySelector('.tasteometer-viz')!
				.getAttribute('title')!;
			if (taste_percentage == '99%') taste_percentage = '100%';
		}
	}

	// create new
	const profile_header = <SideActions inset={!refresh} />;

	if (
		!is_own_profile &&
		page.name != sponsor_list.related.account_name &&
		auth.name
	) {
		// follow
		const follow_button = document.body.querySelector(
			'.header-follower-btn',
		);

		if (follow_button) {
			const follow_wrap = follow_button.parentElement as HTMLElement;

			follow_button.classList.add('btn', 'side-action', 'icon-mask');
			//follow_button.classList.remove('toggle-button', 'header-follower-btn');
			follow_button.setAttribute('data-type', 'follow');
			profile_header.appendChild(follow_wrap.parentElement!);

			if (is_following) {
				follow_button.setAttribute('data-followed', 'true');
			}

			follow_button.appendChild(
				<i>{tl(trans.following_mutuals)}</i>
			);

			follow_wrap.classList.add('follow-combo');

			const chibi_buttons = <div class='chibi-side-buttons' />;

			follow_wrap.appendChild(chibi_buttons);

			friends_button(chibi_buttons);
			more_button(chibi_buttons);
		} else {
			// ignore list
			profile_header.appendChild(html.node`
                <button class="btn side-action icon-mask" data-type="follow" disabled="true" data-ignored="true">
                    ${tl(trans.blocked)}
                </button>
            `);
		}
	}

	if (!is_own_profile) {
		// message
		const msg_button = document.body.querySelector('.header-message-user');
		if (msg_button) {
			if (page.name != sponsor_list.related.account_name) {
				create_profile_top_item(profile_header, {
					name: page.name,
					type: 'message',
					link: msg_button.getAttribute('href'),
					text: tl(trans.send_message),
				});

				if (
					sponsor_list.related.special.length > 0 &&
					page.name == sponsor_list.related.special[0]
				) {
					create_profile_top_item(profile_header, {
						name: page.name,
						type: 'sponsor',
						link: () => sponsor(),
						action: 'button',
					});
				}
			} else {
				profile_header.appendChild(html.node`
                    <button class="btn side-action icon-mask sponsor colourful" onclick=${() =>
						sponsor()} data-type="sponsor">
                        ${tl(trans.sponsor)}
                    </button>
                `);
				profile_header.appendChild(html.node`
                    <a class="btn side-action icon-mask sponsor colourful" href=${msg_button.getAttribute('href')
					} data-type="message_sponsor">
                        ${tl(trans.message_sponsor)}
                    </a>
                `);
			}
		}

		if (page.name != sponsor_list.related.account_name) {
			if (ff('compare')) {
				create_profile_top_item(profile_header, {
					name: page.name,
					type: 'compare',
					link: `${root}bleh/minis/compare?profile=${page.name}`,
					text: tl(trans.compare_plays),
				});
			}
		}
	} else {
		// edit
		create_profile_top_item(profile_header, {
			name: page.name,
			type: 'edit',
			text: tl(trans.edit_profile),
			link: `${root}settings`,
		});
		create_profile_top_item(profile_header, {
			name: page.name,
			type: 'collage',
			link: `${root}bleh/minis/collage`,
			text: tl(trans.create_collage),
		});
		create_profile_top_item(profile_header, {
			name: page.name,
			type: 'obsession',
			text: tl(trans.set_obsession),
			link: `${root}user/${page.name}/obsessions/set`,
		});

		if (ff('minis')) {
			create_profile_top_item(profile_header, {
				name: page.name,
				type: 'minis',
				link: `${root}bleh/minis`,
				text: tl(trans.explore_minis),
			});
		} else {
			create_profile_top_item(profile_header, {
				name: page.name,
				type: 'labs',
				link: `${root}labs`,
				tooltip: `
                    <strong>${tl(trans.labs_by_last)}</strong>
                    <p>${tl(trans.labs_by_last.tagline)}</p>
                `,
				tooltip_style: 'stack',
			});
		}
	}

	if (!page.mobile) {
		page.structure.side!.insertBefore(
			profile_header,
			page.structure.side!.firstElementChild,
		);
	} else {
		page.structure.main!.insertBefore(
			profile_header,
			page.structure.main!.firstElementChild,
		);
	}

	//const summary = page.structure.main!.querySelector('.profile-summary');

	if (
		!is_own_profile &&
		page.name != sponsor_list.related.account_name &&
		auth.name
	) {
		const today = new Date();
		const february = today.getMonth() == 1 && today.getDate() == 14;
		const friended = (useSettings.get('friends') as string[]).includes(page.name);
		const high_tier = ['super', 'very_high', 'high'].includes(taste);

		const valentine = ff('sandrone') && february && friended && high_tier;

		profile_header.after(
			<ProfileTaste tier={taste} formal={taste_formal} percentage={taste_percentage} artists={taste_artists} valentine={valentine} />
		);
	}
}

export function create_profile_top_item(
	parent,
	{
		name,
		link,
		text = '',
		type,
		new_release = false,
		updated = false,
		action = '',
		tooltip = '',
		allow_html = false,
		tooltip_theme = '',
		beta = false,
	},
) {
	log(`creating top item of ${name}, ${link}, ${text}`, 'profile');

	let side_action;
	if (action == 'button') {
		side_action = html.node`
            <button
                class="btn side-action icon-mask"
                data-type=${type}
                onclick=${link}
            >
                ${text || tl(trans[type])}
                ${new_release ? new_indicator() : ''}
                ${updated
				? html.node`<div class="new-badge">${tl(trans.updated)}</div>`
				: ''
			}
                ${beta ? beta_indicator() : ''}
            </button>
        `;
	} else {
		side_action = html.node`
            <a
                class="btn side-action icon-mask"
                data-type=${type}
                href=${link}
            >
                ${text || tl(trans[type])}
                ${new_release ? new_indicator() : ''}
                ${updated
				? html.node`<div class="new-badge">${tl(trans.updated)}</div>`
				: ''
			}
                ${beta ? beta_indicator() : ''}
            </a>
        `;
	}

	parent.appendChild(side_action);
	return side_action;
}

function friends_button(parent: ReactElement) {
	let friendState = (useSettings.get('friends') as string[]).includes(page.name);
	let starredState = useSettings.get('starred_friend') == page.name;

	if (!friendState && starredState) {
		starredState = false;
		useSettings.set('starred_friend', '');
	}

	const elem = html.node`
        <button class="btn side-action colourful icon-mask side-action-small" data-type="close_friends" type="button" onclick=${() => {
			if (friendState) {
				dialog({
					id: 'remove_friend',
					title: tl(trans.remove_friend.name),
					body: html.node`
                        <p>${{
							html: tl(trans.remove_friend.body, {
								u: `<strong>${page.name}</strong>`,
							}),
						}}</p>
                        <div class="modal-footer">
                            <button class="see-more cancel left-icon" onclick=${() =>
							dialog_rm({ id: 'remove_friend' })}>
                                ${tl(trans.cancel)}
                            </button>
                            <div class="fill" />
                            <button class="btn primary icon danger" data-type="minus" onclick=${() => {
							friendState = false;
							starredState = false;

							const new_list = (useSettings.get('friends') as string[]).filter(
								(item) => item != page.name,
							);

							useSettings.set('friends', new_list);
							if (page.name == useSettings.get('starred_friend')) {
								useSettings.set('starred_friend', '');
							}

							dialog_rm({ id: 'remove_friend' });
							update_visual();

							notify({
								id: 'friends',
								title: tl(trans.removed_friend),
								body: page.name,
								icon: icons.minus,
								type: 'error',
							});
						}}>
                                ${tl(trans.remove)}
                            </button>
                        </div>
                    `,
				});
			} else {
				friendState = true;

				useSettings.append('friends', page.name);
				update_visual();

				notify({
					id: 'friends',
					title: tl(trans.added_as_friend),
					body: page.name,
					icon: icons.users,
					type: 'success',
				});
			}
		}} />
    `;

	const tip = tippy(elem, {
		theme: 'stack',
		content: html.node`
            <span></span>
            <div class="hint">${tl(trans.friend_difference_min)}</div>
        `,
	});

	const menu = tippy(elem, {
		theme: 'context-menu',
		content: html.node``,
		placement: 'right-start',
		trigger: 'manual',
		interactive: true,
		interactiveBorder: 10,
		offset: [0, 0],
		appendTo: document.body,

		onShow(instance) {
			instance.popper.addEventListener('click', () => {
				instance.hide();
			});

			instance.setContent(html.node`
                <button class="dropdown-menu-clickable-item colourful" data-type="starred_friend" data-starred="true" onclick=${() => {
					if (starredState) {
						starredState = false;
						useSettings.set('starred_friend', '');
						update_visual();

						notify({
							id: 'friends',
							title: tl(trans.removed_star),
							body: page.name,
							icon: icons.minus,
							type: 'error',
						});
					} else {
						starredState = true;
						useSettings.set('starred_friend', page.name);
						update_visual();

						notify({
							id: 'friends',
							title: tl(trans.added_star),
							body: page.name,
							icon: icons.starred_friend,
						});
					}
				}}>
                    ${starredState
					? tl(trans.remove_as_star_friend)
					: tl(trans.add_as_starred_friend)
				}
                </button>
            `);
		},
	});

	register_menu(elem, menu);

	update_visual();

	function update_visual() {
		elem.setAttribute('data-friends', friendState);
		elem.setAttribute('data-starred', starredState);

		if (starredState) {
			elem.textContent = tl(trans.starred_friend.name);
		} else if (friendState) {
			elem.textContent = tl(trans.close_friends);
		} else {
			elem.textContent = tl(trans.add_as_friend);
		}

		tip.setContent(html.node`
            <span>${elem.textContent} (${tl(trans.friend_difference_min)
			})</span>
            <div class="hint">${tl(trans.right_click_for_more_options)}</div>
        `);
	}

	parent.appendChild(elem);

	setTimeout(() => {
		queue_popup('close_friends', elem);
	}, 0);
}

function more_button(parent: ReactElement) {
	const elem = (
		<Button
			className='side-action side-action-small icon-mask'
			data-type='settings'
			type='button'
		>
			{tl(trans.manage)}
		</Button>
	);

	manage_user(elem);

	parent.appendChild(elem);
}
