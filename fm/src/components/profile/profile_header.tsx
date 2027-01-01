/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { auth, page, root } from '@/build/page';
import { sponsor_list } from '@/build/sponsor';
import { romanise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { Button } from '@/components/button/button.tsx';
import { SideAction, SideActions } from '@/components/button/side.tsx';
import { dialog, dialog_rm } from '@/components/dialog/dialog';
import { notify } from '@/components/dialog/notify';
import { queue_popup } from '@/components/dialog/popup';
import { register_menu } from '@/components/menu';
import { correct_artist } from '@/components/music/lotus';
import { manage_user } from '@/components/profile/manage_user';
import { ff } from '@/components/settings/sku';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { sponsor } from '@/components/sponsor';
import { useSettings } from '@/page.tsx';
import { ReactElement } from 'jsx-dom';
import { html } from 'lighterhtml';
import tippy from 'tippy.js';
import { beta_indicator, new_indicator } from '../shared/indicator';
import { profileTaste, ProfileTaste } from './taste';

export function redesign_profile_header(
	isOwnProfile: boolean,
	isFollowing: boolean,
) {
	if (!auth.name) return;

	const refresh = ff('header_refresh');

	const isSponsorHost = page.name == sponsor_list.related.account_name;

	const baseHeader = document.body.querySelector('.header-info-secondary');
	if (!baseHeader) return;

	// taste
	let taste: profileTaste = '';
	let tastePercentage = '';
	const tasteArtists: string[] = [];
	let tasteFormal = 'NONE';

	if (!isOwnProfile && !isSponsorHost) {
		const tasteMeter = baseHeader.querySelector('.tasteometer');

		if (tasteMeter) {
			taste = tasteMeter.classList[1].replace(
				'tasteometer-compat-',
				'',
			) as profileTaste;

			const artists = tasteMeter.querySelectorAll('a');
			artists.forEach((artist) => {
				tasteArtists.push(
					romanise(correct_artist(artist.getAttribute('title'))),
				);
			});

			tasteFormal = tasteMeter.querySelector(
				'span.tasteometer-compat-colour',
			)?.textContent;

			tastePercentage = tasteMeter
				.querySelector('.tasteometer-viz')!
				.getAttribute('title')!;
			if (tastePercentage == '99%') tastePercentage = '100%';
		}
	}

	// create new
	const sideActions = <SideActions inset={!refresh} />;

	if (
		!isOwnProfile &&
		page.name != sponsor_list.related.account_name &&
		auth.name
	) {
		// follow
		const followButton = document.body.querySelector(
			'.header-follower-btn',
		);

		if (followButton) {
			const followWrap = followButton.parentElement as HTMLElement;

			followButton.classList.add('btn', 'side-action');
			//followButton.classList.remove('toggle-button', 'header-follower-btn');
			followButton.setAttribute('data-type', 'follow');
			followButton.toggleAttribute('data-followed', isFollowing);
			sideActions.appendChild(followWrap.parentElement!);

			followButton.insertBefore(<Icon />, followButton.firstChild);

			followButton.appendChild(<i>{tl(trans.following_mutuals)}</i>);

			followWrap.classList.add('follow-combo');

			const chibi_buttons = <div className='chibi-side-buttons' />;

			followWrap.appendChild(chibi_buttons);

			friends_button(chibi_buttons);
			more_button(chibi_buttons);
		} else {
			// ignore list
			sideActions.appendChild(
				<SideAction disabled>
					<Icon name={icons.block} />
					{tl(trans.blocked)}
				</SideAction>,
			);
		}
	}

	if (!isOwnProfile) {
		// message
		const msg_button = document.body.querySelector('.header-message-user');
		if (msg_button) {
			if (page.name != sponsor_list.related.account_name) {
				sideActions.appendChild(
					<SideAction href={msg_button.getAttribute('href')}>
						<Icon name={icons.message} />
						{tl(trans.send_message)}
					</SideAction>,
				);
			} else {
				sideActions.appendChild(
					<SideAction onClick={sponsor}>
						<Icon name={icons.sponsor} />
						{tl(trans.sponsor)}
					</SideAction>,
				);
				sideActions.appendChild(
					<SideAction href={msg_button.getAttribute('href')}>
						<Icon name={icons.message_sponsor} />
						{tl(trans.message_sponsor)}
					</SideAction>,
				);
			}
		}

		if (
			sponsor_list.related.special.length > 0 &&
			page.name == sponsor_list.related.special[0]
		) {
			sideActions.appendChild(
				<SideAction onClick={sponsor}>
					<Icon name={icons.sponsor} />
					{tl(trans.sponsor)}
				</SideAction>,
			);
		}

		if (page.name != sponsor_list.related.account_name) {
			if (ff('compare')) {
				sideActions.appendChild(
					<SideAction
						href={`${root}bleh/minis/compare?profile=${page.name}`}
					>
						<Icon name={icons.compare} />
						{tl(trans.compare_plays)}
					</SideAction>,
				);
			}
		}
	} else {
		// edit
		sideActions.appendChild(
			<SideAction href={`${root}settings`}>
				<Icon name={icons.edit} />
				{tl(trans.edit_profile)}
			</SideAction>,
		);
		sideActions.appendChild(
			<SideAction href={`${root}bleh/minis/collage`}>
				<Icon name={icons.collage} />
				{tl(trans.create_collage)}
			</SideAction>,
		);
		sideActions.appendChild(
			<SideAction href={`${root}user/${page.name}/obsessions/set`}>
				<Icon name={icons.obsession} />
				{tl(trans.set_obsession)}
			</SideAction>,
		);
		sideActions.appendChild(
			<SideAction href={`${root}bleh/minis`}>
				<Icon name={icons.minis} />
				{tl(trans.explore_minis)}
			</SideAction>,
		);
	}

	if (!page.mobile) {
		page.structure.side!.insertBefore(
			sideActions,
			page.structure.side!.firstElementChild,
		);
	} else {
		page.structure.main!.insertBefore(
			sideActions,
			page.structure.main!.firstElementChild,
		);
	}

	//const summary = page.structure.main!.querySelector('.profile-summary');

	if (
		!isOwnProfile &&
		page.name != sponsor_list.related.account_name &&
		auth.name
	) {
		const today = new Date();
		const february = today.getMonth() == 1 && today.getDate() == 14;
		const friended = (useSettings.get('friends') as string[]).includes(
			page.name,
		);
		const highTier = ['super', 'very_high', 'high'].includes(taste);

		const valentine = ff('sandrone') && february && friended && highTier;

		sideActions.after(
			<ProfileTaste
				tier={taste}
				formal={tasteFormal}
				percentage={tastePercentage}
				artists={tasteArtists}
				valentine={valentine}
			/>,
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
                ${
					updated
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
                ${
					updated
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
	let friendState = (useSettings.get('friends') as string[]).includes(
		page.name,
	);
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

								const new_list = (
									useSettings.get('friends') as string[]
								).filter((item) => item != page.name);

								useSettings.set('friends', new_list);
								if (
									page.name ==
									useSettings.get('starred_friend')
								) {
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
                    ${
						starredState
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
            <span>${elem.textContent} (${tl(
				trans.friend_difference_min,
			)})</span>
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
			data-type='more'
			type='button'
		>
			{tl(trans.manage)}
		</Button>
	);

	manage_user(elem);

	parent.appendChild(elem);
}
