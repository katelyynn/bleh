/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { api_key, auth, discord, page, root } from '@/build/page';
import { sponsor_list } from '@/build/sponsor';
import { bool } from '@/build/tools';
import { lang_info, language, tl, trans } from '@/build/trans';
import { Button } from '@/components/button/button.tsx';
import { dialog, modal } from '@/components/dialog/dialog';
import { notify } from '@/components/dialog/notify';
import { Div } from '@/components/jsx/elements';
import { Section } from '@/components/jsx/page';
import { news } from '@/components/news';
import { start_update, update_check } from '@/components/page/style';
import { Wait } from '@/components/page/wait';
import { SettingGroup } from '@/components/settings/group.tsx';
import { SettingAction } from '@/components/settings/provider/action.tsx';
import { SettingInfo } from '@/components/settings/provider/info.tsx';
import { SettingRadio } from '@/components/settings/provider/radio.tsx';
import { SettingSwitch } from '@/components/settings/provider/switch.tsx';
import { keys } from '@/components/settings/storage';
import { create_badge, load_badges } from '@/components/shared/badge';
import { convert_lang_to_country, Flag } from '@/components/shared/flag';
import {
	Icon,
	icon,
	icons,
	PlusIcon,
	SaveIcon,
} from '@/components/shared/icon';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips.tsx';
import { sponsor, sponsor_manage, sponsors } from '@/components/sponsor';
import { PanelHead } from '@/components/text/head.tsx';
import { SeeMore, SeeMoreGroup } from '@/components/text/see_more.tsx';
import { SubText } from '@/components/text/sub.tsx';
import { version } from '@/main';
import { badge } from '@/types/badge.ts';
import { exclude } from '@/types/generic';
import { createRef } from 'jsx-dom';
import { html, render } from 'lighterhtml';
import { DateTime } from 'luxon';
import {
	page_loading,
	register_skip_to,
	render_setting_page,
} from './bleh_settings';

export function general() {
	if (auth.pro == null) {
		setTimeout(() => {
			render_setting_page('general');
		}, 10);
		page_loading();
		return;
	}

	register_skip_to([]);

	let badge_count = 0;

	const badges = load_badges(auth.name);
	if (badges) badge_count = badges.length;
	//if (auth.pro) badge_count++;

	const auth_key = localStorage.getItem('bleh_auth');
	const auth_valid = localStorage.getItem('bleh_auth_valid') || undefined;

	page.structure.main!.replaceChildren(
		<>
			<Section bleh>
				<PanelHead icon={icons.update}>{tl(trans.updates)}</PanelHead>
				<SettingGroup>{update_setting()}</SettingGroup>
				<Div className={['section-intro', 'less']}>
					<SubText>{tl(trans.issues_updating)}</SubText>
					<SeeMoreGroup>
						<SeeMore href='https://bleh.yuzu.pet/issues' external>
							{tl(trans.report_issue)}
						</SeeMore>
						<SeeMore
							href={`https://discord.gg/${discord}`}
							external
						>
							{tl(trans.join_discord)}
						</SeeMore>
					</SeeMoreGroup>
				</Div>
			</Section>
			<Section bleh>
				<PanelHead icon={icons.user}>{tl(trans.profile)}</PanelHead>
				<SettingGroup>
					{auth.name ? (
						<div className='setting' data-type='info' {...exclude}>
							<div className='avatar-container' {...exclude}>
								<div className='avatar-inner' {...exclude}>
									<img
										src={auth.avatar!}
										alt={auth.name}
										{...exclude}
									/>
								</div>
							</div>
							<div className='heading' {...exclude}>
								<h5 {...exclude}>@{auth.name}</h5>
							</div>
							<div className='info'>
								<p>
									{tl(trans.profile_and_badges, {
										c: badge_count.toString(),
									})}
								</p>
								{badge_count > 0 && badges ? (
									<SeeMore
										onClick={() => {
											badge_prompt(badges);
										}}
									>
										{tl(trans.view)}
									</SeeMore>
								) : (
									''
								)}
							</div>
						</div>
					) : (
						''
					)}
					<SettingInfo name={tl(trans.badge_version)}>
						<p {...exclude}>{sponsor_list.version}</p>
						<SeeMore
							className='sponsor-related'
							icon={icons.update}
							iconPlacement='left'
							onClick={() => {
								sponsors(true, () => {
									render_setting_page('general');
								});
							}}
						>
							{tl(trans.update_check)}
						</SeeMore>
					</SettingInfo>
					{auth.sponsor ? (
						<SettingAction
							name={tl(trans.you_are_a_sponsor)}
							body={tl(trans.sponsor_get_badge)}
						>
							<Button
								primary
								colourful
								className='sponsor-related'
								onClick={sponsor_manage}
							>
								<Icon name={icons.sponsor} />
								{tl(trans.manage)}
							</Button>
							<Button href={`${root}settings`}>
								<Icon name={icons.edit} />
								{tl(trans.edit_profile)}
							</Button>
						</SettingAction>
					) : (
						<SettingAction
							name={tl(trans.news_sponsor_cta)}
							body={tl(trans.sponsor_get_badge)}
						>
							<Button
								primary
								colourful
								className='sponsor-related'
								onClick={sponsor}
							>
								<Icon name={icons.sponsor} />
								{tl(trans.sponsor)}
							</Button>
						</SettingAction>
					)}
				</SettingGroup>
			</Section>
			<Section bleh>
				<PanelHead icon={icons.extension}>API</PanelHead>
				<SettingGroup>
					<SettingAction
						id='setting_api'
						name={tl(trans.api.name)}
						body={tl(trans.api.body)}
					>
						{auth_key == null || !bool(auth_valid) ? (
							<Button
								href={`${root}api/auth?api_key=${api_key}&cb=${root}bleh/api`}
								primary
							>
								<PlusIcon />
								{tl(trans.connect)}
							</Button>
						) : (
							<Button
								href={`${root}api/auth?api_key=${api_key}&cb=${root}bleh/api`}
								primary
							>
								<SaveIcon />
								{tl(trans.connected)}
							</Button>
						)}
					</SettingAction>
					<SettingInfo name={tl(trans.api_status)}>
						<SeeMore href={`${root}settings/applications`}>
							{tl(trans.manage)}
						</SeeMore>
					</SettingInfo>
				</SettingGroup>
			</Section>
			<Section bleh>
				<PanelHead icon={icons.bleh_settings}>
					{tl(trans.branding)}
				</PanelHead>
				<SettingGroup>
					<SettingRadio bind='branding_type' />
				</SettingGroup>
			</Section>
			<Section bleh>
				<PanelHead icon={icons.language}>
					{tl(trans.language)}
				</PanelHead>
				<SettingGroup>
					<Languages />
				</SettingGroup>
				<SettingGroup>
					<SettingAction
						name={tl(trans.submit_language.name)}
						body={tl(trans.submit_language.body)}
					>
						<SeeMore
							href='https://github.com/katelyynn/bleh/wiki/Translations'
							external
						>
							{tl(trans.help_contribute)}
						</SeeMore>
					</SettingAction>
					<SettingSwitch bind='translator' />
				</SettingGroup>
			</Section>
		</>,
	);
}

function Languages() {
	return (
		<Wait for={() => lang_info.en.percent}>
			{() => (
				<Div className='languages'>
					{Object.entries(lang_info)
						.sort(([, a], [, b]) => b.percent - a.percent)
						.map(([key, language]) => (
							<Language code={key} language={language} />
						))}
				</Div>
			)}
		</Wait>
	);
}

function update_setting() {
	let update_btn;
	let pause_btn;

	const update_required = bool(
		localStorage.getItem(keys.update_required) || 'false',
	);
	const last_checked = localStorage.getItem(keys.update_checked_date) || null;
	const version_to_install =
		localStorage.getItem(keys.update_to_version) || null;

	const cont = html.node`
        <div class="setting" data-type="action" id="setting_update" />
    `;

	if (!update_required) {
		render(
			cont,
			html`
				<div class="setting-v2-icon update-center-icon">
					<div class="update-container">
						<div class="bleh-icon" data-type="update" />
					</div>
					${
						last_checked
							? html.node`
                <div class="check-circle colourful">
                    <div class="bleh-icon" data-type="check-thick" />
                </div>
                `
							: ''
					}
				</div>
				<div class="heading">
					${
						last_checked
							? html.node`
                    <h5>${tl(trans.you_are_up_to_date)}</h5>
                    <p class="last-checked">${tl(
						trans.last_checked_date,
					).replace(
						'{d}',
						DateTime.fromJSDate(
							new Date(last_checked),
						).toRelative(),
					)}</p>
                `
							: html.node`
                    <h5>${tl(trans.missing_updates)}</h5>
                    <p class="last-checked">${tl(trans.never_checked)}</p>
                `
					}
				</div>
				<div class="toggle-wrap">
					<button
						class="btn icon"
						data-type="update"
						ref=${(el) => (update_btn = el)}
						onclick=${() =>
							update_check(true, update_btn, (success, error) => {
								if (!success) {
									update_check_failed(error);
									return;
								}

								notify({
									id: 'update',
									title: tl(trans.updates),
									body: tl(trans.checked_for_updates),
									icon: icons.update,
								});
								render_setting_page('general');
							})}
					>
						${tl(trans.check)}
					</button>
					<button
						class="btn primary icon"
						data-type="news"
						onclick=${() => news()}
					>
						${tl(trans.news)}
					</button>
				</div>
			`,
		);
	} else {
		render(
			cont,
			html`
				<div class="setting-v2-icon update-center-icon">
					<div class="update-container spin">
						<div class="bleh-icon" data-type="spinner" />
					</div>
				</div>
				<div class="heading">
					<h5>${tl(trans.update_available_to_install)}</h5>
					${
						last_checked
							? html.node`
                    <p class="last-checked">${tl(trans.last_checked_date, {
						d: DateTime.fromJSDate(
							new Date(last_checked),
						).toRelative(),
					})}</p>
                `
							: html.node`
                    <p class="last-checked">${tl(trans.never_checked)}</p>
                `
					}
				</div>
				<div class="toggle-wrap">
					<div class="button-group">
						<button
							class="btn icon"
							data-type="update"
							ref=${(el) => (update_btn = el)}
							onclick=${() =>
								update_check(
									true,
									update_btn,
									(success, error) => {
										if (!success) {
											update_check_failed(error);
											return;
										}

										notify({
											id: 'update',
											title: tl(trans.updates),
											body: tl(trans.checked_for_updates),
											icon: icons.update,
										});
										render_setting_page('general');
									},
								)}
						>
							${tl(trans.check)}
						</button>
						<button
							class="btn primary icon"
							data-type="update"
							ref=${(el) => (update_btn = el)}
							onclick=${() => start_update()}
						>
							${tl(trans.install_now)}
						</button>
					</div>
				</div>
			`,
		);
	}

	return html.node`
        ${cont}
        <div class="setting" data-type="info">
            <div class="heading">
                <h5>${tl(trans.updating_to_version)}</h5>
            </div>
            <div class="info">
                <p>${version_to_install}</p>
            </div>
        </div>
    `;
}

function update_check_failed(e) {
	notify({
		id: 'update',
		title: tl(trans.updates),
		body: tl(trans.failed_to_check_for_updates),
		icon: icons.update,
		type: 'error',
	});

	dialog({
		id: 'error',
		title: tl(trans.failed_to_check_for_updates),
		body: html.node`
            <div class="error-inner">
                <div class="error-top">
                    ${icon({ name: icons.error })}
                    <div class="error-top-info">
                        <h1 class="error-head">${tl(
							trans.failed_to_check_for_updates,
						)}</h1>
                        <p class="error-body">Either the update files could not be found or there was an error in parsing them.</p>
                    </div>
                </div>
                <pre class="error-info colourful">${
					e
						? html.node`<span class="error-type">${e.name}</span>: ${e.message}`
						: ''
				}${
					e.stack
						? html.node`<br><span class="error-stack">${e.stack}</span>`
						: ''
				}<br>on: ${page.type}/${page.subpage}<br>    ${window.location.pathname}<br>    ${version.build} (${version.sku})</pre>
            </div>
            <div class="modal-footer">
                <div class="fill"></div>
                <a class="see-more" href=${version.url} target="_blank">
                    Try update manually
                </a>
                <a class="see-more" href="https://discord.gg/${discord}" target="_blank">
                    Join Discord
                </a>
                <div class="fill"></div>
            </div>
        `,
		type: 'error',
	});
}

function badge_prompt(badges: badge[]) {
	modal({
		id: 'badges',
		title: auth.name!,
		body: (
			<div className='generic-table-list badge-list'>
				{badges.map((badge: badge) => (
					<div className='generic-table-list-entry badge-list-entry'>
						<div className='name'>
							{create_badge(badge, false, true, true)}
						</div>
						<div className='text'>{badge.reason}</div>
					</div>
				))}
			</div>
		),
		close: 'done',
	});
}

interface LanguageProps {
	code: string;
	language: language;
}

function Language({ code, language }: LanguageProps) {
	const date = createRef();
	const percent = createRef();

	if (['en', 'fae'].includes(code)) return;

	const row = (
		<div className='language-row'>
			<Flag
				code={(convert_lang_to_country[code] || code).toUpperCase()}
				className='language-row-flag'
			/>
			<div className='language-row-content'>
				<strong className='language-row-name'>{language.name}</strong>
				<p className='language-row-by'>
					{tl(
						trans.by_user,
						{
							u: language.by.map((user, i) => (
								<>
									<a href={`${root}user/${user}`}>{user}</a>
									{i < language.by.length - 1 && ', '}
								</>
							)),
						},
						false,
					)}
				</p>
			</div>
			<div className='language-row-sub'>
				{language.percent && (
					<p
						className={['language-row-percent', 'percent', 'colourful']}
						style={{
							'--hue-over': language.percent * 1.2,
							'--sat-over': 1.4,
							'--lit-over': 0.9,
						}}
						data-percent={String(language.percent)}
						ref={percent}
					>
						{language.percent}%
					</p>
				)}
				<p className='language-row-time' ref={date}>
					{language.last_updated != 'latest'
						? DateTime.fromISO(language.last_updated).toRelative({
								style: 'short',
							})
						: language.last_updated}
				</p>
			</div>
			{language.percent && (
				<div
					className={['language-row-progress', 'colourful']}
					style={{
						'--hue-over': language.percent * 1.2,
						'--sat-over': 1.4,
						'--lit-over': 0.9,
						width: `${language.percent}%`,
					}}
					data-percent={String(language.percent)}
				/>
			)}
		</div>
	);

	if (percent.current) {
		hover_tooltip(
			percent.current,
			<Tooltip>
				{tl(trans.amount_translated, {
					c: <strong>{language.translated?.toLocaleString()}</strong>,
				})}
				,{' '}
				{tl(trans.missing_translated, {
					c: <strong>{language.missing?.toLocaleString()}</strong>,
				})}
			</Tooltip>,
		);
	}

	if (date.current && language.last_updated != 'latest') {
		hover_tooltip(
			date.current,
			<Tooltip>
				{DateTime.fromISO(language.last_updated).toLocaleString(
					DateTime.DATE_MED,
				)}
			</Tooltip>,
		);
	}

	return row;
}
