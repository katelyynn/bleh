/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { settings } from '@/build/config';
import { log } from '@/build/log.ts';
import { auth, page, shout_parse_queue } from '@/build/page';
import {
	copy,
	get_language_name,
	lazy,
	romanise,
	translate,
} from '@/build/tools';
import { lang, tl, trans } from '@/build/trans';
import { Button } from '@/components/button/button.tsx';
import { notify } from '@/components/dialog/notify';
import { MarkdownField } from '@/components/markdown/field.tsx';
import { markdown, markdown_preview } from '@/components/markdown/markdown';
import { MenuContents, MenuSeparator } from '@/components/menu/menu.tsx';
import {
	correct_artist,
	correct_item_by_artist,
} from '@/components/music/lotus';
import { convert_to_select } from '@/components/select/select.tsx';
import {
	Keybind,
	KeybindList,
} from '@/components/settings/clickables/keybind.tsx';
import { MenuCheckbox } from '@/components/settings/provider/menu/checkbox.tsx';
import {
	patch_avatar,
	style_name_from_badge,
} from '@/components/shared/avatar';
import { Icon, icons } from '@/components/shared/icon.tsx';
import {
	hover_tooltip,
	menu_tooltip,
	Tooltip,
} from '@/components/shared/tooltips.tsx';
import { TranslatedHeader } from '@/components/shared/translate.tsx';
import { ShoutAction } from '@/components/shout/action.tsx';
import { PanelHead } from '@/components/text/head.tsx';
import { PanelTop, SeeMore, ViewButtons } from '@/components/text/see_more.tsx';
import { SponsorUsername } from '@/components/user/name.tsx';
import { useSettings } from '@/page';
import { exclude } from '@/types/generic';
import { createRef } from 'jsx-dom';
import { DateTime } from 'luxon';
import { Div } from '../jsx/elements';
import { ff } from '../settings/sku';
import { keys } from '../settings/storage';

type ShoutElement = HTMLDivElement & {
	translated: boolean;
};

export function patch_shouts() {
	if (!page.structure.main) return;

	const use_md = settings.shout_markdown;

	const shout_controls = page.structure.main.querySelector(
		'.shoutbox-controls-wrapper:not([data-shout-patched])',
	);
	if (shout_controls) {
		shout_controls.setAttribute('data-shout-patched', 'true');
		shout_header(shout_controls);
	}

	const cache = JSON.parse(localStorage.getItem(keys.profile_cache) || '{}');

	const shouts = page.structure.main.querySelectorAll(
		'.shout:not([data-kate-processed])',
	) as NodeListOf<ShoutElement>;

	shouts.forEach((shout, index) => {
		try {
			shout.setAttribute('data-kate-processed', 'true');
			shout.style.setProperty('--delay', index * 0.04 + 's');

			shout.classList.add('icon-mask');

			const shout_name = shout.querySelector('.shout-user > a');
			if (!shout_name) return;

			const shout_name_text = shout_name.textContent;

			shout_name.replaceChildren(
				<SponsorUsername cache={cache}>
					{shout_name_text}
				</SponsorUsername>,
			);

			const shout_avatar = shout.querySelector(
				'.shout-user-avatar',
			) as HTMLDivElement;
			//const img = shout_avatar.querySelector('img') as HTMLImageElement;

			const badge = patch_avatar(shout_avatar, shout_name_text, 'shout');
			shout.appendChild(
				<ShoutAction name={shout_name_text} wrap={shout}>
					{shout_avatar}
				</ShoutAction>,
			);

			if (badge) {
				if (badge.type && badge.type == 'avatar-status-dot--staff') {
					shout.classList.add('staff-shout');
				}

				style_name_from_badge(shout_name, badge);
			}

			const shout_body = shout.querySelector('.shout-body');
			if (!shout_body) return;

			const shout_p = shout_body.querySelector('p')!;
			const shout_text = shout_p.textContent.trim();

			if (settings.shout_markdown) {
				shout_parse_queue.push({ element: shout_p });
			}

			const indicator = (
				<div
					className='shout-vote-indicator colourful'
					aria-checked='false'
					{...exclude}
				/>
			);
			shout.appendChild(indicator);

			// timestamp
			const timestamp = shout.querySelector(
				'.shout-timestamp',
			) as HTMLAnchorElement;
			if (timestamp) {
				const timestamp_text = timestamp.querySelector(
					'.shout-timestamp time',
				);

				hover_tooltip(
					timestamp,
					<Tooltip>{timestamp_text!.getAttribute('title')}</Tooltip>,
				);

				timestamp_text!.removeAttribute('title');

				timestamp_text!.textContent = DateTime.fromISO(
					timestamp_text!.getAttribute('datetime')!,
				).toRelative();
			}

			const action_list = shout.querySelector(
				'.shout-actions',
			) as HTMLElement;

			const actions = action_list.querySelectorAll(
				'.shout-actions .shout-action',
			);
			const actionButtons: HTMLElement[] = [];

			actions.forEach((action) => {
				const buttons = action.querySelectorAll('button, a');
				buttons.forEach((button: HTMLElement) => {
					button.classList.add('shout-action-button', 'see-more');
					actionButtons.push(button);

					if (button.classList.contains('vote-button')) {
						button.classList.add('left-icon');
						button.insertBefore(
							<Icon name={icons.arrow_up} />,
							button.firstChild,
						);
					} else if (button.classList.contains('shout-reply')) {
						button.setAttribute('data-no-preload', '');
						button.appendChild(<Icon name={icons.external} />);
					}
				});
			});

			const top = (
				<Div className='shout-top'>
					<Div className='shout-basics'>
						{shout_name.parentElement}
						{timestamp}
					</Div>
					{action_list}
				</Div>
			);

			shout.insertBefore(top, shout.firstChild);

			const more_button = shout.querySelector('.shout-more-actions');
			if (more_button) {
				more_button.classList?.add('see-more', 'shout-action-button');
				more_button.insertBefore(
					<Icon name={icons.settings} />,
					more_button.firstChild,
				);
			}

			// detect vote status
			const form = shout.querySelector('.vote-button-toggle');

			const voted_button = form?.querySelector('.vote-button--voted');
			const unvote_button = form?.querySelector(
				'.vote-button:not(.vote-button--voted)',
			);

			if (!voted_button || !unvote_button) return;

			// if the ALREADY VOTED button changes to MODIFIED STATE when clicked,
			// that means the server gave us a shout that is ALREADY VOTED
			const initial_is_voted =
				voted_button.getAttribute('data-ajax-form-sets-state') ==
				'modified-state';

			indicator.setAttribute('aria-checked', initial_is_voted.toString());

			voted_button.classList.add('colourful');
			voted_button.addEventListener('click', vote_button);
			unvote_button.classList.add('colourful');
			unvote_button.addEventListener('click', vote_button);

			function vote_button() {
				setTimeout(() => {
					const modified =
						form.getAttribute('data-ajax-form-state') ==
						'modified-state';
					const current_is_voted = initial_is_voted != modified;

					indicator.setAttribute(
						'aria-checked',
						current_is_voted.toString(),
					);
				}, 0);
			}

			const menu = shout.querySelector('.shout-more-actions-menu')!;

			const buttons = menu.querySelectorAll('button');
			buttons.forEach((button) => {
				const type = button.classList[1];
				if (type == 'more-item--delete') {
					button.textContent = tl(trans.delete);
					button.classList.add('colourful', 'danger-subtle');
				} else if (type == 'more-item--report') {
					button.textContent = tl(trans.report);
					button.classList.add('colourful', 'danger-subtle');
				}
			});

			const body = shout.querySelector('.shout-body');

			menu.insertBefore(
				<>
					<Button
						menu
						onClick={() => {
							if (shout.translated) return;

							translate(shout_text, lang).then((res) => {
								shout.translated = true;

								shout_body.setAttribute(
									'data-show-translated',
									'true',
								);

								if (settings.shout_markdown) {
									res.translated = markdown(res.translated);
								}

								const detected = get_language_name(
									res.detected,
								);

								shout_body.appendChild(
									<>
										<TranslatedHeader from={detected} />
										<p className='translated-body'>
											{res.translated}
										</p>
									</>,
								);
							});
						}}
					>
						<Icon name={icons.translate} />
						{tl(trans.translate)}
					</Button>
					<Button
						menu
						onClick={() => {
							copy(shout_text);
						}}
					>
						<Icon name={icons.copy} />
						{tl(trans.copy)}
					</Button>
					<MenuSeparator />
				</>,
				menu.firstElementChild,
			);

			const sendForm = shout.querySelector(
				'.form-group--submit',
			) as HTMLElement;
			shout_send(sendForm);

			function update() {
				const theme = useSettings.get('theme') as string;

				shout.setAttribute('data-theme', theme);
				top.setAttribute('data-theme', theme);
				body?.setAttribute('data-theme', theme);
				action_list?.setAttribute('data-theme', theme);
				shout_avatar.setAttribute('data-theme', theme);
				indicator.setAttribute('data-theme', theme);

				actions.forEach((button) => {
					button.setAttribute('data-theme', theme);
				});

				actionButtons.forEach((button) => {
					button.setAttribute('data-theme', theme);
				});
				more_button?.setAttribute('data-theme', theme);

				/*const src = img.src;

				if (theme == 'yuzu') {
					img.src = avatar(src, 'arXL');
				} else if (src == avatar(src, 'arXL')) {
					img.src = avatar(src, 'avatar70s');
				}*/
			}

			update();
			useSettings.on('theme', update);
		} catch (e) {
			notify({
				id: 'shout',
				title: tl(trans.shouts),
				body: 'Failed to be modified :(',
				type: 'error',
				icon: icons.shoutbox,
			});
			log('failed to modify', 'shout', 'error', { error: e });
		}
	});

	if (settings.shout_markdown && shout_parse_queue.length > 0) {
		parse_shout_queue();
	}

	// enter a shout field
	const shoutForms = document.querySelectorAll(
		'.shout-form:not([data-shout-form])',
	);
	shoutForms.forEach((shoutForm) => {
		shoutForm.setAttribute('data-shout-form', 'true');

		const avatar = shoutForm.querySelector(
			'.shout-user-avatar',
		) as HTMLDivElement;

		patch_avatar(avatar, auth.name, 'shout');
		shoutForm.appendChild(
			<ShoutAction name={auth.name!} wrap={shoutForm}>
				{avatar}
			</ShoutAction>,
		);

		const sendForm = shoutForm.querySelector(
			'.form-group--submit',
		) as HTMLElement;
		shout_send(sendForm);

		const helpText = shoutForm.querySelector('.form-row-help-text')!;
		helpText.classList.add('dual-tip', 'shout-help-text');

		const originalTextarea = shoutForm.querySelector('textarea')!;

		let placeholder = originalTextarea.placeholder;

		const isReply = placeholder.includes(auth.name!);

		if (!isReply) {
			if (page.type == 'user') {
				placeholder = tl(trans.shoutbox_placeholder_user, {
					u: auth.name,
					v: page.name,
				}) as string;
			} else {
				placeholder = tl(trans.shoutbox_placeholder, {
					u: auth.name,
					v:
						page.type == 'artist'
							? romanise(correct_artist(page.name))
							: ['album', 'track'].includes(page.type)
								? romanise(
										correct_item_by_artist(
											page.name,
											page.sister,
										),
									)
								: page.name,
				}) as string;
			}
		}
		originalTextarea.placeholder = placeholder;

		const chars = createRef();
		const preview = createRef();

		originalTextarea.parentElement!.appendChild(
			<MarkdownField
				elem={originalTextarea as HTMLTextAreaElement}
				shoutbox
			/>,
		);

		originalTextarea.addEventListener('input', () => {
			const val = originalTextarea.value;

			chars.current.textContent = tl(trans.value_characters_max, {
				v: `${val.length}/1000`,
			});
			chars.current.setAttribute(
				'data-exceeded',
				`${val.length >= 1000}`,
			);

			if (use_md) {
				preview.current.toggleAttribute('disabled', val.length <= 0);
			}
		});

		helpText.replaceChildren(
			<>
				{use_md && (
					<Div
						className='tip preview icon-mask'
						onClick={() => markdown_preview(originalTextarea.value)}
						ref={preview}
						disabled={originalTextarea.value.length <= 0}
					>
						{tl(trans.preview)}
					</Div>
				)}
				<Div className='tip characters colourful' ref={chars}>
					{tl(trans.value_characters_max, {
						v: `${originalTextarea.value.length}/1000`,
					})}
				</Div>
			</>,
		);

		shoutForm.addEventListener('keydown', (e) => {
			const input = e as KeyboardEvent;
			// CTRL + ENTER
			if (input.ctrlKey && input.keyCode == 13) {
				input.preventDefault();

				const button = sendButton.querySelector(
					'.btn-post-shout',
				) as HTMLButtonElement;
				button.click();

				notify({
					id: 'shout',
					title: tl(trans.shouts),
					body: tl(trans.sent),
					icon: icons.shoutbox,
				});
			}
		});
	});
}

function shout_send(form: HTMLElement) {
	if (!form) return;

	const button = form.querySelector('.btn-post-shout') as HTMLButtonElement;
	if (!button) return;

	button.classList.add('btn', 'btn-send-shout-generic', 'icon');
	button.textContent = tl(trans.send) as string;
	button.removeAttribute('disabled');

	/* this is a joke */
	/*button.parentElement.insertBefore(html.node`
		<button class="btn icon primary" data-type="ai">
			Write<span class="new-badge">PRO</span>
		</button>
	`, button);*/

	if (page.mobile) return;

	hover_tooltip(
		button,
		<Tooltip>
			{tl(trans.send_quickly_with, {
				kbd: (
					<KeybindList text>
						<Keybind value='⌘' text />
						<Keybind value='⏎' text />
					</KeybindList>
				),
			})}
		</Tooltip>,
		{
			delay: [500, 0],
		},
	);
}

export function shout_header(shout_controls?: HTMLDivElement) {
	let panel;
	const settings_btn = createRef();

	if (page.subpage == 'shoutbox_shout') {
		panel = page.structure.main!.querySelector(
			'.shoutbox:not([data-shout-patched])',
		);
		if (!panel) return;

		panel.setAttribute('data-shout-patched', 'true');

		panel.insertBefore(
			<PanelTop>
				<PanelHead top icon={icons.shoutbox}>
					{tl(trans.shouts)}
				</PanelHead>
				<ViewButtons accompany>
					<p className='notice'>{tl(trans.single_shout)}</p>
				</ViewButtons>
				<ViewButtons>
					<SeeMore
						blend
						iconPlacement='left'
						icon={icons.settings}
						ref={settings_btn}
					>
						{tl(trans.settings)}
					</SeeMore>
				</ViewButtons>
			</PanelTop>,
			panel.firstElementChild,
		);
	} else if (shout_controls) {
		panel = shout_controls.parentElement!;
		if (shout_controls.classList.contains('shoutbox')) return;

		shout_controls.classList.remove('section-controls');

		if (panel.hasAttribute('data-shout-patched')) return;
		panel.setAttribute('data-shout-patched', 'true');

		const select_btn = panel.querySelector(
			'.dropdown-menu-clickable-button',
		);

		convert_to_select(select_btn);

		select_btn?.classList?.remove(
			'section-control',
			'dropdown-menu-clickable-button',
		);

		const header = panel.querySelector(':scope > h2');
		if (header) header.remove();

		let link = window.location.href;
		let shoutbox_link = '+shoutbox';
		if (page.type == 'user' || page.type == 'event') {
			shoutbox_link = 'shoutbox';
		}

		if (!page.subpage.startsWith('shoutbox')) link += `/${shoutbox_link}`;

		panel.insertBefore(
			<PanelTop>
				<PanelHead top icon={icons.shoutbox}>
					{tl(trans.shouts)}
				</PanelHead>
				{select_btn && (
					<ViewButtons accompany>{shout_controls}</ViewButtons>
				)}
				<ViewButtons>
					<SeeMore
						blend
						iconPlacement='left'
						icon={icons.settings}
						ref={settings_btn}
					>
						{tl(trans.settings)}
					</SeeMore>
				</ViewButtons>
			</PanelTop>,
			panel.firstElementChild,
		);
	} else {
		const candidate = page.structure.main!.querySelector(
			'#shoutbox:not(.shoutbox-preview) > h2',
		);
		if (!candidate) return;

		candidate.replaceWith(
			<PanelTop>
				<PanelHead top icon={icons.shoutbox}>
					{tl(trans.shouts)}
				</PanelHead>
				<ViewButtons>
					<SeeMore
						blend
						iconPlacement='left'
						icon={icons.settings}
						ref={settings_btn}
					>
						{tl(trans.settings)}
					</SeeMore>
				</ViewButtons>
			</PanelTop>,
		);
	}

	if (!settings_btn.current) return;

	menu_tooltip(
		settings_btn.current,
		<MenuContents>
			<MenuCheckbox bind='shout_markdown' />
			<MenuCheckbox bind='accessible_name_colours' />
			<MenuCheckbox bind='underline_links' />
		</MenuContents>,
	);

	if (!panel) return;

	const cant_shout = panel.querySelector('.shouting-unavailable');
	if (cant_shout) {
		cant_shout.replaceChildren(
			<div className='loading-data-container'>
				<div className='loading-data-text static' data-type='shouts'>
					{tl(trans.cant_shout)}
				</div>
			</div>,
		);
	}
}

export function parse_shout_queue() {
	if (shout_parse_queue.length == 0) return;

	const element = shout_parse_queue.shift()?.element;

	if (element) {
		lazy(element, () => {
			const parsed = markdown(element.textContent);
			element.classList.add('markdown-body');
			element.replaceChildren(parsed);
			log('parsed one shout', 'shout', 'log');
		});
	}

	if (shout_parse_queue.length > 0) setTimeout(parse_shout_queue, 50);
}

export function shout_messages() {
	if (!page.structure.main) return;

	const alerts: NodeListOf<Element> = page.structure.main.querySelectorAll(
		'.shout-messages > .alert',
	);
	alerts.forEach((alert) => {
		if (alert.classList.contains('alert-danger')) {
			// assume its the generic rate limit
			notify({
				id: 'shout',
				title: tl(trans.shouts),
				body: tl(trans.failed_to_send),
				type: 'error',
				icon: icons.shoutbox,
			});
		} else {
			return;
		}

		alert.remove();
	});
}

export function join_the_conversation(blocked: boolean) {
	if (!ff('join_the_conversation')) return;

	const join = page.structure.main!.querySelector('.btn-shouts-join');
	if (!join) return;

	if (blocked) {
		join.remove();
		return;
	}

	const use_partial = !ff('use_full_shoutbox');

	const partial = use_partial ? 'partial/' : '';

	let search = window.location.search;
	if (!use_partial) {
		search = search.replace('shoutbox-sort=', 'sort=');
	}

	const url = `${window.location.pathname}/+${partial}shoutbox${window.location.search}`;

	const shoutbox = (
		<section
			className='shoutbox-preview lazy-shoutbox shoutbox--with-header'
			id='shoutbox'
		>
			<PanelHead icon={icons.shoutbox}>{tl(trans.shouts)}</PanelHead>
			<div className='loading-data-container'>
				<div className='loading-data-text'>
					{tl(trans.loading_conversations)}
				</div>
			</div>
		</section>
	);

	join.replaceWith(shoutbox);

	lazy(shoutbox, () => {
		fetch(url)
			.then((res) => {
				if (!res.ok) {
					throw new Error();
				}

				return res.text();
			})
			.then((res) => {
				const doc = new DOMParser().parseFromString(res, 'text/html');

				const new_shoutbox = doc.querySelector(
					use_partial ? '.shoutbox' : '.col-main > section',
				);
				if (!new_shoutbox) throw new Error();

				if (use_partial) {
					shoutbox.innerHTML = '';
					shoutbox.appendChild(new_shoutbox);
				} else {
					shoutbox.replaceWith(new_shoutbox);
					shout_header(
						new_shoutbox.querySelector('.section-controls'),
					);
				}
			})
			.catch(handle_shout_error);
	});

	function handle_shout_error(
		// js can literally throw any type for errors so i think this should be unknown
		e: unknown,
	) {
		console.error(e);
		shoutbox.replaceChildren(
			<>
				<PanelHead icon={icons.shoutbox}>{tl(trans.shouts)}</PanelHead>
				<div className='loading-data-container'>
					<div className='alert alert-error'>
						{e && e instanceof Error
							? e.message
							: tl(trans.shoutbox_failed)}
					</div>
				</div>
			</>,
		);
	}
}
