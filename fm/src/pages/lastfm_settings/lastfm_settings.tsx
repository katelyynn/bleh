/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { settings } from '@/build/config';
import { log } from '@/build/log';
import { auth, page, root } from '@/build/page';
import { tl, trans } from '@/build/trans';
import { Button } from '@/components/button/button.tsx';
import { bleh_auto_edits } from '@/components/dialog/auto_edit';
import { SettingsFooter } from '@/components/form/footer.tsx';
import { Token } from '@/components/form/token.tsx';
import { Input } from '@/components/input/input.tsx';
import { Div } from '@/components/jsx/elements.tsx';
import { Section } from '@/components/jsx/page.tsx';
import { radio, radio_convert } from '@/components/radio/radio_toggle';
import { SettingGroup } from '@/components/settings/group.tsx';
import {
	render_shoutbox_preview,
	render_track_preview,
} from '@/components/settings/preview';
import { SettingAction } from '@/components/settings/provider/action.tsx';
import { SettingInput } from '@/components/settings/provider/input.tsx';
import { SettingLabel } from '@/components/settings/provider/main.tsx';
import { SettingSelect } from '@/components/settings/provider/select.tsx';
import { SettingSwitch } from '@/components/settings/provider/switch.tsx';
import { select, select_prepare } from '@/components/settings/select';
import { setting } from '@/components/settings/settings';
import { toggle } from '@/components/settings/toggle';
import { avatar } from '@/components/shared/avatar';
import { icons, SaveIcon } from '@/components/shared/icon.tsx';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips.tsx';
import { PanelHead } from '@/components/text/head.tsx';
import { SeeMore } from '@/components/text/see_more.tsx';
import { html, render } from 'lighterhtml';
import tippy from 'tippy.js';
import { bleh_name_change } from './name_change.tsx';
import { lastfm_settings_profile } from './profile.tsx';

// patch last.fm settings
export function bleh_native_settings() {
	if (settings.skip_patching_lastfm_settings) {
		page.structure.main.insertBefore(
			html.node`
            <section class="loading-disabled">
                <div class="alert alert-warning">${tl(
					trans.you_have_disabled_bleh_visuals_for_settings,
				)}</div>
            </section>
        `,
			page.structure.main.firstElementChild,
		);
		skip_patch();
		return;
	}

	try {
		const no_data = page.structure.container.querySelector(
			':scope > .no-data-message',
		);
		if (no_data) page.structure.main.appendChild(no_data);

		if (page.subpage == 'overview') {
			lastfm_settings_profile();
		} else if (page.subpage == 'privacy') {
			patch_settings_privacy_tab();
		} else if (page.subpage == 'subscription_overview') {
			const panel = page.structure.container.querySelector('.row + div');

			const subscription = panel.querySelector('#current-subscription');
			const edits = panel.querySelector('#automatic-edits');
			const merch_h = panel.querySelector(':scope > h2');
			const merch = panel.querySelector('#mechandise-discount');
			const history = panel.querySelector('#pro-history');

			merch.insertBefore(merch_h, merch.firstElementChild);

			page.structure.main.appendChild(subscription);
			page.structure.main.appendChild(edits);
			page.structure.main.appendChild(merch);
			page.structure.main.appendChild(history);

			const button = subscription.querySelector('.btn-primary');
			if (button) {
				button.classList.add('subscription-button', 'icon', 'primary');
			}

			const more_link_wrap = edits.querySelector('.more-link');
			if (more_link_wrap) {
				more_link_wrap.classList = '';
				const edit_buttons = more_link_wrap.querySelectorAll('a');
				edit_buttons.forEach((edit_button, index) => {
					edit_button.classList.add(
						'btn',
						'edit-lead-button',
						'icon',
						'primary',
					);

					if (index == 0) edit_button.classList.add('edit-album');
					else edit_button.classList.add('edit-track');
				});
			}
		} else if (page.subpage.startsWith('subscription_automatic-edits')) {
			bleh_auto_edits();
		} else if (page.subpage == 'account_overview') {
			bleh_accounts();
		} else if (page.subpage == 'website') {
			//bleh_website();
		} else if (page.subpage == 'change-username_overview') {
			bleh_name_change();
		} else if (page.subpage == 'applications_overview') {
			lastfmSessions();
		}
	} catch (e) {
		page.structure.main!.insertBefore(
			html.node`
            <div class="bleh--panel">
                <div class="loading-data-container">
                    <div class="alert alert-error">${
						e && e.message ? e.message : e
					}</div>
                </div>
            </div>
        `,
			page.structure.main!.firstElementChild,
		);
		console.error(e);
	}

	skip_patch();
}

function skip_patch() {
	page.structure.side!.appendChild(html.node`
        <section>
            <div class="setting-group">
                ${setting({ id: 'skip_patching_lastfm_settings' })}
            </div>
        </section>
    `);
}

// privacy
function patch_settings_privacy_tab() {
	const privacy_panel = document.getElementById('privacy');

	// if we can continue, we are on privacy tab
	const token = document.body
		.querySelector('[name="csrfmiddlewaretoken"]')
		.getAttribute('value');

	bleh_communication_panel(token);
	patch_settings_privacy_panel(token, privacy_panel);
}

function bleh_communication_panel() {
	const profile_notes =
		JSON.parse(localStorage.getItem('bleh_profile_notes')) || {};

	const panel = page.structure.main.querySelector('#ignorelist');
	panel.classList.add('bleh--panel');

	const alert = panel.querySelector('.alert');

	const list = panel.querySelectorAll('.ignore-list tr');

	const new_list = document.createElement('div');
	new_list.classList.add(
		'generic-table-list',
		'user-vertical-list',
		'take-space',
	);

	let exceeded = false;
	const exceed_amount = 10;
	let amount = 0;

	Array.from(list)
		.reverse()
		.forEach((item, index) => {
			const name = item.querySelector('td').textContent.trim();
			const form = item.querySelector('form');
			const button = form.querySelector('button');

			button.classList.add(
				'btn',
				'icon',
				'chibi',
				'danger-subtle',
				'list-action',
				'colourful',
			);
			button.setAttribute('data-type', 'x');
			tippy(button, {
				content: tl(trans.remove),
			});

			const entry = html.node`
            <div class="generic-table-list-entry user-vertical-list-item">
                <div class="name">
                    <a class="mention" href="${root}user/${name}" target="_blank">@${name}</a>
                </div>
                <div class="text preview">
                    ${
						profile_notes.hasOwnProperty(name)
							? html.node`
                        <p id="profile-note-row-preview--${name}">${{
							html: profile_notes[name],
						}}</p>
                    `
							: ''
					}
                </div>
                <div class="actions">
                    ${form}
                </div>
            </div>
        `;

			if (index > exceed_amount && !exceeded) exceeded = true;

			if (exceeded) entry.classList.add('entry-is-exceeded');

			new_list.appendChild(entry);
			amount += 1;
		});

	if (exceeded) {
		const remainder = amount - exceed_amount;

		new_list.classList.add('list-is-exceeded');
		new_list.setAttribute('data-expanded', 'false');

		const expand = html.node`
            <button class="see-more expand-down left-icon" onclick=${() => {
				expand.style.display = 'none';
				new_list.setAttribute('data-expanded', 'true');
			}}>
                ${tl(trans.view_count_more).replace(
					'{c}',
					remainder.toString(),
				)}
            </button>
        `;

		new_list.appendChild(expand);
	}

	const form = page.structure.main.querySelector('[name="ignorelist"]');

	if (page.token == '') {
		page.token = form
			.querySelector('[name="csrfmiddlewaretoken"]')
			.getAttribute('value');
	}

	render(
		panel,
		html`
			<h4>${tl(trans.block_list)}</h4>
			<div class="user-top-panel">
				<div class="user-top-avatar user-top-avatar-side-left">
					<div class="bleh-icon"></div>
				</div>
				<img
					class="user-top-avatar user-top-avatar-main"
					src=${avatar(auth.avatar, 'avatar300s')}
					alt=${auth.name}
				/>
				<div class="user-top-avatar user-top-avatar-side-right">
					<div class="bleh-icon"></div>
				</div>
			</div>
			${alert}
			<form
				action="${root}settings/privacy#ignorelist"
				name="ignorelist"
				method="post"
			>
				<input
					type="hidden"
					name="csrfmiddlewaretoken"
					value=${page.token}
				/>
				<div class="setting-group">
					<div class="setting v" data-type="text">
						<div class="heading">
							<h5>${tl(trans.profile)}</h5>
						</div>
						<div class="input-container content-form">
							<input
								type="text"
								maxlength="80"
								id="id_user"
								name="user"
								placeholder=${tl(trans.enter_username)}
							/>
							<input
								type="hidden"
								name="listaction"
								value="add"
							/>
							<input
								type="hidden"
								name="submit"
								value="ignorelist"
							/>
							<button
								class="btn primary icon block colourful danger-subtle"
								type="submit"
							>
								${tl(trans.block)}
							</button>
						</div>
					</div>
				</div>
			</form>
			<div class="setting-group">${new_list}</div>
			<div class="alert alert-info">
				${tl(trans.blocked_count, { c: amount })}
			</div>
			<div class="sep" />
			<h5>${tl(trans.when_blocked)}</h5>
			<div class="to-consider">
				<ul class="to-consider-good">
					<li>${tl(trans.blocked_user_public)}</li>
					<li>${tl(trans.blocked_user_message)}</li>
					<li>${tl(trans.blocked_user_new_shouts)}</li>
				</ul>
				<ul class="to-consider-bad">
					<li>${tl(trans.blocked_user_old_shouts)}</li>
					<li>${tl(trans.blocked_user_view_profile)}</li>
				</ul>
			</div>
		`,
	);
}

function patch_settings_privacy_panel(token, privacy_panel) {
	privacy_panel.classList.add('bleh--panel');

	// get info before destroying
	const original_privacy_settings = {
		recent_listening: privacy_panel.querySelector(
			'#id_hide_realtime',
		) as HTMLInputElement,
		receiving_msgs: privacy_panel.querySelector(
			'#id_message_privacy',
		) as HTMLSelectElement,
		disable_shoutbox: privacy_panel.querySelector(
			'#id_shoutbox_disabled',
		) as HTMLInputElement,
	};

	let recent_listening_preview;
	let shoutbox_preview;

	render(
		privacy_panel,
		html`
			<h4>${tl(trans.privacy)}</h4>
			<form action="${root}settings/privacy" name="privacy" method="post">
				<input
					type="hidden"
					name="csrfmiddlewaretoken"
					value=${token}
				/>
				<div
					class="inner-preview pad"
					ref=${(el) => (recent_listening_preview = el)}
				>
					${render_track_preview(
						original_privacy_settings.recent_listening.checked,
						false,
						true,
						true,
					)}
				</div>
				<div class="setting-group">
					${toggle({
						value: original_privacy_settings.recent_listening
							.checked,
						name: original_privacy_settings.recent_listening.name,
						title: tl(trans.recent_listening.name),
						body: tl(trans.recent_listening.body),
						standalone: false,
						func: (val: boolean) => {
							render(
								recent_listening_preview,
								render_track_preview(val, false, true, true),
							);
						},
					})}
					<div class="setting" data-type="select">
						<div class="heading">
							<h5>${tl(trans.allow_messages_from)}</h5>
						</div>
						${select({
							values: select_prepare(
								original_privacy_settings.receiving_msgs,
							),
							initial:
								original_privacy_settings.receiving_msgs.value,
							name: original_privacy_settings.receiving_msgs.name,
							in_settings: true,
						})}
					</div>
				</div>
				<div
					class="inner-preview pad"
					ref=${(el) => (shoutbox_preview = el)}
				>
					${render_shoutbox_preview(
						original_privacy_settings.disable_shoutbox.checked,
					)}
				</div>
				<div class="setting-group">
					${toggle({
						value: original_privacy_settings.disable_shoutbox
							.checked,
						name: original_privacy_settings.disable_shoutbox.name,
						title: tl(trans.close_shouts.name),
						body: tl(trans.close_shouts.body),
						standalone: false,
						func: (val: boolean) => {
							render(
								shoutbox_preview,
								render_shoutbox_preview(val),
							);
						},
					})}
				</div>
				<div class="settings-footer">
					<button type="submit" class="btn-primary save">
						${tl(trans.save)}
					</button>
					<input type="hidden" value="privacy" name="submit" />
				</div>
			</form>
		`,
	);
}

function bleh_accounts() {
	const token = page.structure
		.main!.querySelector('[name="csrfmiddlewaretoken"]')!
		.getAttribute('value')!;

	const email_language = page.structure.main!.querySelector(
		'[name="language"]',
	) as HTMLSelectElement;
	const marketing_emails = page.structure.main!.querySelector(
		'[name="opt_in_marketing"]',
	) as HTMLInputElement;
	const email = (
		page.structure.main!.querySelector('[name="email"]') as HTMLInputElement
	).value;
	const captcha = page.structure.main!.querySelector(
		'.lfm-recaptcha',
	) as HTMLElement;

	const alert = page.structure.main!.querySelector(
		'.alert-success',
	) as HTMLElement;

	page.structure.main!.replaceChildren(
		<>
			<section className='bleh--panel'>
				<PanelHead icon={icons.user}>{tl(trans.information)}</PanelHead>
				{alert}
				<SettingGroup>
					<form
						action={`${root}settings/change-username/send-email`}
						method='post'
					>
						<Token value={token} />
						<div className='setting' data-type='text'>
							<SettingLabel
								name={tl(trans.username.name)}
								body={tl(trans.username.body, {
									contact_support: (
										<a
											href='https://support.last.fm'
											target='_blank'
										>
											{tl(trans.username.contact_support)}
										</a>
									),
								})}
							/>
							<Input
								type='text'
								name='current_username'
								value={auth.name!}
								disabled
								required
								saveManually
								saveIcon={icons.message}
								saveText={tl(trans.send)}
								submit
							/>
							<input
								type='hidden'
								value='change_username'
								name='submit'
							/>
						</div>
					</form>
				</SettingGroup>
				<SettingGroup>
					<form
						action={`${root}settings/account`}
						name='change-email'
						method='post'
					>
						<Token value={token} />
						<div className='setting' data-type='text'>
							<SettingLabel name={tl(trans.email)} />
							<Input
								type='text'
								name='email'
								value={email}
								required
								saveManually
								submit
							/>
							<input
								type='hidden'
								value='email_update'
								name='submit'
							/>
						</div>
					</form>
				</SettingGroup>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.password}>
					{tl(trans.password)}
				</PanelHead>
				<form
					action={`${root}settings/account/password`}
					name='change-password'
					method='post'
				>
					<Token value={token} />
					<SettingGroup>
						<SettingInput
							name={tl(trans.password)}
							type='password'
							id='password'
							required
							saveManually={false}
						/>
						<SettingInput
							name={tl(trans.new_password)}
							type='password'
							id='new_password'
							required
							saveManually={false}
						/>
						<SettingInput
							name={tl(trans.confirm_password)}
							type='password'
							id='new_password_confirmation'
							required
							saveManually={false}
						/>
						{captcha}
					</SettingGroup>
					<SettingsFooter>
						<Button primary type='submit'>
							<SaveIcon />
							{tl(trans.save)}
						</Button>
					</SettingsFooter>
				</form>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.shoutbox}>
					{tl(trans.communication)}
				</PanelHead>
				<form
					action={`${root}settings/account`}
					name='email-settings'
					method='post'
				>
					<Token value={token} />
					<SettingGroup>
						<SettingSelect
							name={tl(trans.email_language)}
							values={select_prepare(email_language)}
							value={email_language.value}
							id={email_language.name}
						/>
						<SettingSwitch
							name={tl(trans.marketing_emails.name)}
							body={tl(trans.marketing_emails.body)}
							value={marketing_emails.checked}
							id={marketing_emails.name}
						/>
					</SettingGroup>
					<SettingsFooter>
						<Button primary type='submit'>
							<SaveIcon />
							{tl(trans.save)}
						</Button>
						<input
							type='hidden'
							value='email_settings'
							name='submit'
						/>
					</SettingsFooter>
				</form>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.lock}>{tl(trans.security)}</PanelHead>
				<SettingGroup>
					<SettingAction name={tl(trans.logout_everywhere)}>
						<SeeMore
							icon={icons.logout}
							iconPlacement='left'
							colourful
							className='danger-subtle'
							href={`${root}settings/account/logout-everywhere`}
						>
							{tl(trans.logout)}
						</SeeMore>
					</SettingAction>
					<SettingAction
						name={tl(trans.delete_account.name)}
						body={tl(trans.delete_account.body)}
					>
						<SeeMore
							icon={icons.trash}
							iconPlacement='left'
							colourful
							className='danger-subtle'
							href={`${root}settings/account/delete`}
						>
							{tl(trans.delete_account_permanently, {
								u: auth.name,
							})}
						</SeeMore>
					</SettingAction>
				</SettingGroup>
			</section>
		</>,
	);
}

function bleh_website() {
	const token = page.structure.row
		.querySelector('[name="csrfmiddlewaretoken"]')
		.getAttribute('value');

	const auto_correct = page.structure.main.querySelector(
		'[name="corrections_enabled"]:checked',
	);

	const preferred_affiliate = page.structure.main.querySelector(
		'[name="preferred_affiliate"]:checked',
	);

	const timezone = page.structure.main.querySelector('[name="timezone"]');
	const help_text = page.structure.main.querySelector('.js-field-help-text');

	const location = page.structure.main.querySelector(
		'[data-require="components/location-form-field-v2"]',
	);

	const radius = page.structure.main.querySelector('[name="event_radius"]');

	let timezone_text;
	page.structure.main.insertBefore(
		html.node`
            <form class="dont-move" action="${root}settings/website" method="post">
                <input type="hidden" name="csrfmiddlewaretoken" value="${token}">
                <section class="bleh--panel">
                    <h4>${tl(trans.website)}</h4>
                    <div class="setting-group">
                        <div class="setting v2" data-type="options">
                            <div class="heading">
                                <h5>${tl(
									trans.auto_correct_scrobbles.name,
								)}</h5>
                                <p>${tl(trans.auto_correct_scrobbles.body)}</p>
                            </div>
                            ${radio({
								name: auto_correct.name,
								value: auto_correct.value,
								values: {
									False: {
										name: tl(
											trans.auto_correct_scrobbles.false,
										),
									},
									True: {
										name: tl(
											trans.auto_correct_scrobbles.true,
										),
									},
								},
							})}
                        </div>
                    </div>
                    <div class="alert alert-danger">
                        ${tl(trans.auto_correct_scrobbles.warning)}
                    </div>
                </section>
                <section class="bleh--panel">
                    <h4>${tl(trans.events)}</h4>
                    <div class="setting-group">
                        <div class="setting v2" data-type="select">
                            <div class="heading">
                                <h5>${tl(trans.timezone)}</h5>
                                <p ref=${(el) =>
									(timezone_text =
										el)}>${help_text.textContent.trim()}</p>
                            </div>
                            ${select({
								values: select_prepare(timezone),
								initial: timezone.value,
								name: timezone.name,
								func: (val: string) => {
									fetch(
										`${root}settings/partial/timezone-help-text?tz=${val}&ajax=1`,
									)
										.then((res) => res.text())
										.then((dom) => {
											const parser = new DOMParser();
											const doc = parser.parseFromString(
												dom,
												'text/html',
											);

											const text = doc.querySelector('p');
											if (!text) return;

											timezone_text.textContent =
												text.textContent;
										})
										.catch((e) =>
											log(
												'unable to get text',
												'timezone',
												'error',
												{ e },
											),
										);
								},
								in_settings: true,
							})}
                        </div>
                        <div class="setting v2" data-type="action">
                            <div class="heading">
                                <h5>${tl(trans.location.name)}</h5>
                                <p>${tl(trans.location.body)}</p>
                            </div>
                            <div>
                                ${location}
                            </div>
                        </div>
                        <div class="setting v2" data-type="select">
                            <div class="heading">
                                <h5>${tl(trans.event_radius)}</h5>
                            </div>
                            ${select({
								values: select_prepare(radius),
								initial: radius.value,
								name: radius.name,
								in_settings: true,
							})}
                        </div>
                    </div>
                    <div class="settings-footer end">
                        <button type="submit" class="btn-primary save">
                            ${tl(trans.save)}
                        </button>
                        <input type="hidden" value="website" name="submit">
                    </div>
                </section>
            </form>
            <section class="bleh--panel">
                <h4>${tl(trans.playback)}</h4>
                <form action="${root}settings/website" method="post">
                    <input type="hidden" name="csrfmiddlewaretoken" value=${token}>
                    <div class="setting-group">
                        <div class="setting v2" data-type="options">
                            <div class="heading">
                                <h5>${tl(trans.preferred_affiliate.name)}</h5>
                                <p>${tl(trans.preferred_affiliate.body)}</p>
                            </div>
                            ${radio({
								name: preferred_affiliate.name,
								value: preferred_affiliate.value,
								values: radio_convert(
									page.structure.main.querySelectorAll(
										'#id_preferred_affiliate > .lfm-form-radio',
									),
								),
							})}
                        </div>
                    </div>
                    <div class="settings-footer end">
                        <button type="submit" class="btn-primary save">
                            ${tl(trans.save)}
                        </button>
                        <input type="hidden" value="playback" name="submit">
                    </div>
                </form>
            </section>
        `,
		page.structure.main.firstElementChild,
	);

	const website = page.structure.main.querySelector('#website');
	website.remove();

	const playback = page.structure.main.querySelector('#playback');
	playback.remove();
}

function lastfmSessions() {
	const sessionTypes = page.structure.main.querySelectorAll(
		'.api-sessions',
	) as NodeListOf<HTMLElement>;

	let suggested: HTMLElement;
	let connected: HTMLElement;

	if (sessionTypes.length > 1) {
		suggested = sessionTypes[0];
		connected = sessionTypes[1];
	} else {
		connected = sessionTypes[0];
	}

	page.structure.main.replaceChildren(
		<>
			<Section className='applications'>
				<PanelHead icon={icons.extension}>
					{tl(trans.applications)}
				</PanelHead>
				<p>{tl(trans.applications_intro)}</p>
			</Section>
			{suggested && (
				<Section>
					<PanelHead icon={icons.sparkle}>
						{tl(trans.suggested)}
					</PanelHead>
					{suggested}
				</Section>
			)}
			<Section>
				<PanelHead icon={icons.check}>{tl(trans.connected)}</PanelHead>
				{connected}
			</Section>
		</>,
	);

	sessionTypes.forEach((sessionType) => {
		const sessions = sessionType.querySelectorAll('.api-session');

		sessions.forEach((session) => {
			const details = session.querySelector('.api-session-details');
			const form = session.querySelector('form');

			const button = form.querySelector('button');
			button.classList.add(
				'btn',
				'api-session-button',
				'icon-mask',
				'chibi',
			);

			hover_tooltip(
				button,
				<Tooltip>{button.textContent.trim()}</Tooltip>,
			);

			const name = details.querySelector(
				'.api-session-app-name',
			) as HTMLElement;
			const desc = details.querySelector(
				'.api-session-app-description',
			) as HTMLElement;
			const status = details.querySelector(
				'.api-session-status',
			) as HTMLElement;
			const used = details.querySelector(
				'.api-session-app-last-used',
			) as HTMLElement;
			const image = details.querySelector(
				'.api-session-app-image',
			) as HTMLImageElement;

			image.classList = '';

			const defaultImage = image.src.endsWith(
				'14d19fbdca555c1782176cd789e81af7.png',
			);

			session.replaceChildren(
				<>
					<Div className='session-header'>
						<Div
							className='session-image'
							data-default-image={String(defaultImage)}
						>
							{image}
						</Div>
						<Div className='session-details'>
							{name}
							{desc}
						</Div>
						{form}
					</Div>
					{(status || used) && (
						<Div className='session-footer'>
							{status}
							{used}
						</Div>
					)}
				</>,
			);
		});
	});
}
