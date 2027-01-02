/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { settings } from '@/build/config';
import { log } from '@/build/log.ts';
import { auth, discord, page, root } from '@/build/page';
import { dark_themes, getThemes, light_themes, theme } from '@/build/theme.ts';
import { bool, copy, get_language_name, sanitise } from '@/build/tools';
import { lang, lang_info, lastfm_languages, tl, trans } from '@/build/trans';
import {
	Button,
	ButtonCombo,
	ButtonComboSeparator,
	ButtonInnerContent,
} from '@/components/button/button.tsx';
import { queue_popup } from '@/components/dialog/popup';
import { bleh_message_list } from '@/components/inbox/messages';
import { bleh_notification_list } from '@/components/inbox/notifications';
import { GenericLinkMenu } from '@/components/menu';
import {
	MenuContents,
	MenuLabel,
	MenuSeparator,
} from '@/components/menu/menu.tsx';
import {
	NavWindow,
	NavWindowContents,
	NavWindowHeader,
} from '@/components/menu/nav_window.tsx';
import { submit_scrobble } from '@/components/music/scrobble';
import { news } from '@/components/news';
import { prompt_for_update } from '@/components/page/style';
import { input } from '@/components/settings/input';
import { setting } from '@/components/settings/settings';
import { ff } from '@/components/settings/sku';
import { create_badge, load_badges } from '@/components/shared/badge';
import {
	context_menu_tooltip,
	hover_tooltip,
	menu_tooltip,
	Tooltip,
	TOOLTIP_DELAY,
	TooltipInstance,
} from '@/components/shared/tooltips.tsx';
import { is_sponsor, sponsor } from '@/components/sponsor';
import { Tabbed } from '@/components/tab/tabbed.tsx';
import { PanelHead } from '@/components/text/head.tsx';
import { toggle_theme } from '@/config.tsx';
import { version } from '@/main';
import { useSeasons, useSettings } from '@/page.tsx';
import {
	load_profile_cache_externally,
	open_starred_friend_window,
} from '@/pages/profile/profile';
import { isYearOver } from '@/pages/profile/wrapped';
import { exclude } from '@/types/generic';
import { createRef, CSSProperties, ReactElement, RefObject } from 'jsx-dom';
import { html, render } from 'lighterhtml';
import tippy from 'tippy.js';
import { InboxButton } from '../button/inbox';
import { notify } from '../dialog/notify';
import { Div, Span } from '../jsx/elements';
import { LoadingData } from '../loading/loading';
import { redirect } from '../music/music';
import { MenuRadio } from '../settings/provider/menu/radio';
import { keys } from '../settings/storage';
import { avatar } from '../shared/avatar';
import { convert_lang_to_country, Flag } from '../shared/flag';
import { Icon, icon, icons } from '../shared/icon';
import { NewIndicator } from '../shared/indicator';
import { TextFlip } from '../text/text_flip';
import { Track, Tracklist } from '../track/track';
import { page_search } from './search';

export function update_branding_type(state = useSettings.get('branding_type')) {
	const season = useSeasons.get().current?.id || '';

	const logo = <span className='home-logo-container' />;

	page.state.home_link.replaceChildren(logo);

	if (state == 'bleh') {
		logo.replaceChildren(
			<Div className={['home-logo', 'bleh-logo']} data-season={season}>
				<Div className='brand-inner' data-season={season}>
					{version.brand}
				</Div>
			</Div>,
		);
	} else if (state == 'lastfm') {
		logo.replaceChildren(
			<Div className={['home-logo', 'lastfm-logo']} data-season={season}>
				<Div className='brand-inner' data-season={season}>
					Last.fm
				</Div>
			</Div>,
		);
	}

	const update_required = bool(localStorage.getItem(keys.update_required));

	if (update_required) {
		page.state.home_link.setAttribute('href', `${root}bleh?setting=update`);

		page.state.home_link.appendChild(
			<Span className='home-version'>
				<Div className='update-container'>
					<Icon name={icons.update} />
				</Div>
			</Span>,
		);

		hover_tooltip(
			page.state.home_link,
			<Tooltip>{tl(trans.update_available_to_install)}</Tooltip>,
		);
	} else {
		page.state.home_link.setAttribute('href', `${root}music`);
	}
}

export function append_nav() {
	if (settings.developer && !page.structure.indicator) {
		const page_indicator = <div className='page-indicator' />;
		document.documentElement.appendChild(page_indicator);

		page.structure.indicator = page_indicator;
	}

	if (!page.structure.loader) {
		const loader = (
			<Div className='page-loader'>
				<Div className='page-loader-bar'>
					<Div className='page-loader-bar-fill' />
				</Div>
			</Div>
		);
		document.body.appendChild(loader);
		page.structure.loader = loader;
	}

	if (!page.structure.style_warning) {
		const style_warning = (
			<div
				className='style-warning'
				style={{
					position: 'fixed',
					top: 0,
					left: 0,
					right: 0,
					padding: '15px',
					background: '#fff',
					zIndex: 100000000,
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					gap: '30px',
				}}
			>
				{!page.disabled ? (
					<>
						<strong>{tl(trans.style_warning)}</strong>
						<button
							type='button'
							className='btn-primary'
							onClick={() => {
								useSettings.set('branch', 'uwu');
								useSettings.set('dev', false);
								window.location.reload();
							}}
						>
							{tl(trans.re_enable_style_loading)}
						</button>
						<button
							type='button'
							className='btn-primary'
							onClick={() => {
								open(`https://bleh.yuzu.pet/download`);
							}}
						>
							{tl(trans.check_for_updates)}
						</button>
					</>
				) : (
					<>
						<strong>
							This page has bleh automatically disabled.
						</strong>
						<button
							type='button'
							className='btn-primary'
							onClick={() => {
								window.history.back();
								window.location.reload();
							}}
						>
							Go back one page
						</button>
					</>
				)}
			</div>
		);
		document.body.appendChild(style_warning);
		page.structure.style_warning = style_warning;
	}

	if (page.disabled) return;

	const update_required = bool(
		localStorage.getItem(keys.update_required) || 'false',
	);

	page.state.quick_access_items = {
		home: {
			name: tl(trans.home),
			icon: icons.home,
			url: `${root}music`,
		},
		reports: {
			name: tl(trans.reports),
			icon: icons.listening_report,
			url: `${root}user/${auth.name}/listening-report`,
		},
		library: {
			name: tl(trans.library),
			icon: icons.library,
			url: `${root}user/${auth.name}/library`,
		},
		shouts: {
			name: tl(trans.shouts),
			icon: icons.shoutbox,
			url: `${root}user/${auth.name}/shoutbox`,
		},
		events: {
			name: tl(trans.events),
			icon: icons.events,
			url: `${root}user/${auth.name}/events`,
		},
		obsessions: {
			name: tl(trans.obsessions),
			icon: icons.obsessions,
			url: `${root}user/${auth.name}/obsessions`,
		},
		bookmarks: {
			name: tl(trans.bookmarks),
			icon: icons.bookmark,
			url: `${root}music/+bookmarks`,
		},
		friends: {
			name: tl(trans.friends),
			icon: icons.friends,
			url: `${root}user/${auth.name}/friends`,
		},
		notifications: {
			name: tl(trans.notifications),
			icon: icons.notifications,
			url: `${root}inbox/notifications`,
		},
		messages: {
			name: tl(trans.messages),
			icon: icons.messages,
			url: `${root}inbox`,
		},
		collage: {
			name: tl(trans.collage),
			icon: icons.collage,
			url: `${root}bleh/minis/collage`,
		},
		compare: {
			name: tl(trans.compare),
			icon: icons.compare,
			url: `${root}bleh/minis/compare`,
		},
		scrobble: {
			name: tl(trans.scrobble),
			icon: icons.plus,
			action: () => submit_scrobble({}),
		},
	};

	const masthead = document.body.querySelector('.masthead');
	if (!masthead) return;
	const inner = masthead.querySelector('.masthead-inner-wrap')!;

	const masthead_logo = inner.querySelector('.masthead-logo')!;

	const home_link = createRef();

	const search_wrap = createRef();

	const new_links = createRef();
	const minis = createRef();

	masthead_logo.replaceChildren(
		<>
			<a className='hidden-link' {...exclude}>
				Last.fm
			</a>
			<a
				className={['btn', 'navigation-item', 'home-link']}
				href={`${root}music`}
				ref={home_link}
				{...exclude}
			/>
			<nav
				className={[
					'navlist',
					'navlist--more',
					'masthead-nav',
					'masthead-nav-top',
				]}
				ref={new_links}
				{...exclude}
			>
				<ul className='navlist-items' {...exclude}>
					<Button
						className='masthead-nav-control'
						href={`${root}charts`}
					>
						<Icon name={icons.charts} />
						{tl(trans.charts)}
						{ff('aihara') && <NewIndicator />}
					</Button>
					<Button
						className='masthead-nav-control'
						href={`${root}music/+bookmarks`}
						hideBelow='vertical'
					>
						<Icon name={icons.bookmark} />
						{tl(trans.bookmarks)}
					</Button>
					<Button
						className='masthead-nav-control'
						href={`${root}bleh/minis`}
						ref={minis}
					>
						<Icon name={icons.minis} />
						{tl(trans.minis)}
					</Button>
					<Button
						chibi
						className='masthead-nav-control'
						tooltip={tl(trans.more)}
						notSelect
						opens={
							<MenuContents>
								<Button
									menu
									href={`${root}music/+bookmarks`}
									showAbove='vertical'
								>
									<Icon name={icons.bookmark} />
									{tl(trans.bookmarks)}
								</Button>
								<MenuSeparator showAbove='vertical' />
								<Button
									menu
									colourful
									accented
									href={`https://discord.gg/${discord}`}
									external
									data-type='discord'
								>
									<Icon />
									{tl(trans.join_discord)}
								</Button>
								<Button
									menu
									colourful
									accented
									className='sponsor-related'
									onClick={() => sponsor()}
								>
									<Icon name={icons.sponsor} />
									{tl(trans.sponsor)}
								</Button>
								<Button
									menu
									colourful
									accented
									href='https://github.com/katelyynn/lotus/issues/new/choose'
									external
									className='lotus'
								>
									<Icon name={icons.lotus} />
									{tl(trans.suggest_correction)}
								</Button>
								<MenuSeparator />
								<Button menu href={`${root}bleh/general`}>
									<Icon name={icons.update} />
									{tl(trans.updates)}
								</Button>
								<Button menu onClick={() => news()}>
									<Icon name={icons.news} />
									{tl(trans.news)}
								</Button>
								<Button
									menu
									href='https://bleh.yuzu.pet/issues'
									external
								>
									<Icon name={icons.issue} />
									{tl(trans.report_issue)}
								</Button>
							</MenuContents>
						}
					>
						<Icon name={icons.more} />
						{tl(trans.more)}
					</Button>
				</ul>
			</nav>
		</>,
	);
	masthead_logo.after(<Span className='navlist-search' ref={search_wrap} />);

	page.state.home_link = home_link.current;

	update_branding_type();

	//const last_checked = localStorage.getItem(keys.update_checked_date) || null;

	context_menu_tooltip(
		home_link.current,
		<MenuContents>
			<MenuRadio bind='branding_type' />
			<Button menu href={`${root}bleh/general`}>
				<Icon name={icons.update} />
				{tl(trans.check_for_updates)}
			</Button>
		</MenuContents>,
	);

	const year = isYearOver();
	if (year) {
		setTimeout(() => {
			queue_popup(`collage_${year}`, minis.current, 'bottom', {
				name: tl(trans.collage_yearly.name, { year }),
				body: tl(trans.collage_yearly.body, { year }),
			});
		}, 100);
	}

	//const navs = inner.querySelector('.masthead-nav-wrap');

	const search = inner.querySelector(
		'.masthead-search-form',
	) as HTMLFormElement;
	const form = search.querySelector(
		'.masthead-search-field',
	) as HTMLInputElement;
	form.placeholder = tl(trans.search_for_anything) as string;

	page_search(search, form);

	const submit = search.querySelector('.masthead-search-submit');
	submit.classList.add('btn', 'chibi', 'icon-mask');
	submit.setAttribute('data-type', 'search');

	search_wrap.current.replaceChildren(
		<Span className='navlist-search-container'>{search}</Span>,
	);

	// 2025-04-14
	const new_auth = masthead.querySelector('.auth-dropdown-menu');

	const links = masthead.querySelector(
		'.masthead-nav:not(.masthead-nav-top) .navlist-items',
	);
	render(links, html``);

	const auth_link = masthead.querySelector(
		'.masthead-nav-wrap > .site-auth .auth-link',
	);

	auth_link?.classList.add('select-button', 'select-in-settings');
	auth_link?.setAttribute('data-no-preload', '');

	function update() {
		const theme = useSettings.get('theme') as string;

		masthead?.setAttribute('data-theme', theme);
		masthead_logo?.setAttribute('data-theme', theme);
		auth_link?.setAttribute('data-theme', theme);
		search_wrap.current?.setAttribute('data-theme', theme);
		search?.setAttribute('data-theme', theme);
		new_links.current?.setAttribute('data-theme', theme);
		links.parentElement?.setAttribute('data-theme', theme);
	}

	update();

	// TODO: move this to global scope to reduce duplicates
	useSettings.on('theme', update);

	if (!auth_link) {
		render(
			links,
			html`
				${() => {
					const elem = html.node`
                        <li class="masthead-nav-item">
                            <a class="btn masthead-nav-control chibi" href="${root}bleh" data-label="bleh_no_auth">
                                ${tl(trans.bleh_settings)}
                            </a>
                        </li>
                    `;

					tippy(elem, {
						content: tl(trans.bleh_settings),
					});

					return elem;
				}}
			`,
		);

		masthead.appendChild(html.node`
            <div class="mobile-controls">
                <a class="btn mobile-control icon" data-type="register" href="${root}join">
                    ${tl(trans.sign_up)}
                </a>
                <a class="btn mobile-control icon" aria-checked=${
					page.type == 'settings' || page.type == 'bleh_settings'
				} data-menu-item="settings" href="${root}bleh">
                    ${tl(trans.settings)}
                </a>
                <a class="btn mobile-control icon" data-type="login" href="${root}login">
                    ${tl(trans.log_in)}
                </a>
            </div>
        `);

		return;
	}

	if (auth_link.hasAttribute('data-bleh')) return;
	auth_link.setAttribute('data-bleh', 'true');

	auth_link.classList.add('icon-r');

	const name = html.node`
		<p class="auth-link-name">${auth.name}</p>
	`;
	auth_link.appendChild(name);

	/*hover_tooltip(
		auth_link,
		<Tooltip>{auth.name}</Tooltip>
	);*/

	queue_popup('navigation_menu', auth_link);

	load_profile_cache_externally(auth.name).then((cache) => {
		if (cache.username) name.textContent = cache.username;
	});

	/*const badges = load_badges(auth.name, true);

	if (badges) {
		auth_link.appendChild(create_badge(badges, false, false, true));
	} else if (auth.pro) {
		auth_link.appendChild(html.node`
			<span class="label user-status-subscriber auth-badge">${tl(trans.badges['user-status-subscriber'].name)
			}</span>
		`);
	}*/

	const badges = load_badges(auth.name, true);

	/*let quick_switcher = html.node`
		<li class="masthead-nav-item">
			<button class="masthead-nav-control" data-type="cmd" onclick=${() => page.state.rabbit()}>
				${tl(trans.quick_switcher)}
			</button>
		</li>
	`;

	tippy(quick_switcher, {
		content: tl(trans.quick_switcher)
	});

	links.appendChild(quick_switcher);*/

	// configure bleh
	const bleh_container = (
		<Button
			className='masthead-nav-control'
			shrinkBelow='vertical'
			href={`${root}bleh`}
		/>
	);
	const bleh_container_tooltip = <Tooltip />;

	/*hover_tooltip(
		bleh_container,
		bleh_container_tooltip,
	);*/

	function update_bleh() {
		const state = useSeasons.get();

		/*bleh_container.setAttribute('data-hidden', String(!state.current));*/

		if (!state.current) {
			bleh_container.setAttribute('href', `${root}bleh`);
			bleh_container.replaceChildren(
				<>
					<Icon name={icons.bleh_settings} />
					{version.brand}
				</>,
			);
			bleh_container_tooltip.textContent = tl(
				trans.bleh_settings,
			) as string;
		} else {
			bleh_container.setAttribute('href', `${root}bleh/seasonal`);
			bleh_container.replaceChildren(
				<>
					<TextFlip
						items={[
							<ButtonInnerContent
								className='seasonal-inner-text colourful'
								shrinkBelow='vertical'
								data-season={
									state.current ? state.current.id : 'none'
								}
							>
								<Icon
									className='bleh-seasonal-icon'
									data-season={
										state.current
											? state.current.id
											: 'none'
									}
								/>
								{tl(
									trans.seasonal.listing[
										state.current
											? state.current.id
											: 'none'
									],
								)}
							</ButtonInnerContent>,
							<ButtonInnerContent shrinkBelow='vertical'>
								<Icon name={icons.bleh_settings} />
								{version.brand}
							</ButtonInnerContent>,
						]}
						interval={7000}
					/>
				</>,
			);
			bleh_container_tooltip.replaceChildren(
				<>
					<Div
						className={['icon-combo', 'colourful']}
						data-season={state.current ? state.current.id : 'none'}
					>
						<Icon />
						<p>
							{tl(
								trans.seasonal.listing[
									state.current ? state.current.id : 'none'
								],
							)}
						</p>
					</Div>
				</>,
			);
		}
	}

	update_bleh();
	useSeasons.on(update_bleh);
	links!.appendChild(bleh_container);

	// music
	if (auth.pro) {
		const music = (
			<Button className='masthead-nav-control' shrinkBelow='vertical'>
				<Icon name={icons.now_playing} />
				{tl(trans.music)}
			</Button>
		);

		const status_container = createRef();

		const musicMenu = menu_tooltip(
			music,
			<NavWindow>
				<NavWindowHeader
					icon={icons.now_playing}
					name={tl(trans.music)}
				/>
				<NavWindowContents
					className='music-status'
					ref={status_container}
				>
					<LoadingData>{tl(trans.loading)}</LoadingData>
				</NavWindowContents>
			</NavWindow>,
			{
				onShow: () => {
					if (page.now.name) render_status_container(page.now);

					live_status().then((status) =>
						render_status_container(status),
					);
				},
			},
		);

		function render_status_container(status: music_status) {
			if (!status) return;

			status_container.current.replaceChildren(
				<>
					<Tracklist>
						<Track
							art={status.avatar}
							name={status.name}
							artist={status.artist}
							album={status.active ? status.album : undefined}
							url={`${root}music/${redirect()}${sanitise(status.artist)}/_/${sanitise(status.name)}`}
							active={status.active}
							margin={false}
							requestClose={() => {
								musicMenu.hide();
							}}
						/>
					</Tracklist>
					<Div className='status-time'>
						{status.active ? (
							<p
								className={[
									'status-text',
									'status-time-text',
									'chartlist-now-scrobbling',
								]}
							>
								{tl(trans.scrobbling_now)}
							</p>
						) : (
							<p
								className={[
									'status-text',
									'status-time-text',
									'inactive',
								]}
							>
								{tl(trans.recent_scrobble)}
							</p>
						)}
					</Div>
				</>,
			);
		}

		links.appendChild(music);
	}

	const notif_count = Number(
		new_auth.querySelector(
			'[data-analytics-label="notifications"] + .auth-avatar-notification-count-badge',
		)?.textContent || '0',
	);
	const messages_count = Number(
		new_auth.querySelector(
			'[data-analytics-label="inbox"] + .auth-avatar-notification-count-badge',
		)?.textContent || '0',
	);

	const count = notif_count + messages_count;

	if (useSettings.get('hybrid_inbox')) {
		const inbox = (
			<InboxButton
				notifications={notif_count}
				messages={messages_count}
			/>
		) as HTMLButtonElement;

		/*hover_tooltip(
			inbox,
			<Tooltip>{tl(trans.inbox)}</Tooltip>,
		);*/

		const tabbed = createRef();
		const pages = {
			notifications: {
				icon: icons.notifications,
				label: tl(trans.notifications),
				content: () => {},
			},
			messages: {
				icon: icons.messages,
				label: tl(trans.messages),
				content: () => {},
			},
		};

		const menu = menu_tooltip(
			inbox,
			<NavWindow>
				<NavWindowContents>
					<Tabbed
						header={
							<PanelHead
								top
								small
								icon={icons.inbox}
								margin={false}
							>
								{tl(trans.inbox)}
							</PanelHead>
						}
						chibi
						ref={tabbed}
						page={useSettings.get('inbox_view') as string}
						pages={pages}
					/>
				</NavWindowContents>
			</NavWindow>,
			{
				onShow: () => {
					pages.notifications.content = () => {
						useSettings.set('inbox_view', 'notifications');

						const elem = <div className='inbox-content' />;
						page.state.inbox_content = elem;
						page.state.notifications_content = elem;
						page.state.messages_content = elem;

						render_inbox();
						return elem;
					};
					pages.messages.content = () => {
						useSettings.set('inbox_view', 'messages');

						const elem = <div className='inbox-content' />;
						page.state.inbox_content = elem;
						page.state.notifications_content = elem;
						page.state.messages_content = elem;

						render_inbox();
						return elem;
					};

					tabbed.current.update();
				},
			},
		);

		const ctx = context_menu_tooltip(
			inbox,
			<MenuContents>
				<Button
					menu
					onClick={() => {
						ctx.hide();
						if (menu.is_mounted) return;

						inbox.click();
					}}
				>
					<Icon name={icons.inbox} />
					{tl(trans.open)}
				</Button>
				<MenuSeparator />
				<Button menu href={`${root}inbox/notifications`}>
					<Icon name={icons.notifications} />
					{tl(trans.notifications)}
					<Icon name={icons.external} indicator />
				</Button>
				<Button menu href={`${root}inbox`}>
					<Icon name={icons.messages} />
					{tl(trans.messages)}
					<Icon name={icons.external} indicator />
				</Button>
			</MenuContents>,
		);

		links.appendChild(inbox);

		queue_popup('inbox', inbox);
	} else {
		const notifications = html.node`
            <a class="btn masthead-nav-control icon chibi inbox-item" data-type="notifications" href="${root}inbox/notifications">
                <div class="counter" data-count=${notif_count}>${notif_count}</div>
            </a>
        `;

		notifications.addEventListener('click', (e) => {
			const cmd =
				e.getModifierState('Control') || e.getModifierState('Meta');
			const new_tab = e.button === 1 || cmd;

			// only allow clicking link if new tab action
			if (!new_tab) e.preventDefault();
		});

		hover_tooltip(
			notifications,
			<Tooltip>{tl(trans.notifications)}</Tooltip>,
		);

		tippy(notifications, {
			content: html.node`
                <div class="window-header">
                    ${icon({
						name: icons.notifications,
						identifier: 'window_header',
					})}
                    <div class="window-title">${tl(trans.notifications)}</div>
                </div>
                <div class="window-content" />
            `,
			theme: 'nav-window',
			placement: 'top',
			interactive: true,
			interactiveBorder: 10,
			trigger: 'click',
			appendTo: document.body,

			onShow(instance) {
				page.state.notifications_content =
					instance.popper.querySelector('.window-content');

				render(
					page.state.notifications_content,
					html`
						<div class="mini-notifications content-loading">
							<div class="loading-data-container">
								<div class="loading-data-text">
									${tl(trans.loading)}
								</div>
							</div>
						</div>
					`,
				);

				if (page.notifications.list) {
					render_notifications(page.notifications.list, true);
				}

				fetch_notifications().then((notifications) =>
					render_notifications(notifications, true),
				);
			},
		});

		links.appendChild(notifications);

		//

		const messages = html.node`
            <a class="btn masthead-nav-control icon chibi inbox-item" data-type="messages" href="${root}inbox">
                <div class="counter" data-count=${messages_count}>${messages_count}</div>
            </a>
        `;

		messages.addEventListener('click', (e) => {
			const cmd =
				e.getModifierState('Control') || e.getModifierState('Meta');
			const new_tab = e.button === 1 || cmd;

			// only allow clicking link if new tab action
			if (!new_tab) e.preventDefault();
		});

		hover_tooltip(messages, <Tooltip>{tl(trans.messages)}</Tooltip>);

		tippy(messages, {
			content: html.node`
                <div class="window-header">
                    ${icon({
						name: icons.messages,
						identifier: 'window_header',
					})}
                    <div class="window-title">${tl(trans.messages)}</div>
                </div>
                <div class="window-content" />
            `,
			theme: 'nav-window',
			placement: 'top',
			interactive: true,
			interactiveBorder: 10,
			trigger: 'click',
			appendTo: document.body,

			onShow(instance) {
				page.state.messages_content =
					instance.popper.querySelector('.window-content');

				render(
					page.state.messages_content,
					html`
						<div class="mini-notifications content-loading">
							<div class="loading-data-container">
								<div class="loading-data-text">
									${tl(trans.loading)}
								</div>
							</div>
						</div>
					`,
				);

				if (page.messages.list) {
					render_messages(page.messages.list, true);
				}

				fetch_messages().then((messages) =>
					render_messages(messages, true),
				);
			},
		});

		links.appendChild(messages);
	}

	function render_notifications(notifications, bypass = false) {
		if (settings.inbox_view != 'notifications' && !bypass) return;

		bleh_notification_list(notifications, true);

		render(
			page.state.notifications_content,
			html`
				<div class="mini-notifications">
					${notifications}
					<p class="more-link">
						<a class="see-more" href="${root}inbox/notifications"
							>${tl(trans.read_more)}</a
						>
					</p>
				</div>
			`,
		);
	}

	function render_messages(messages, bypass = false) {
		if (settings.inbox_view != 'messages' && !bypass) return;

		bleh_message_list(messages, true);

		render(
			page.state.messages_content,
			html`
				<div class="mini-notifications">
					${messages}
					<p class="more-link">
						<a class="see-more" href="${root}inbox"
							>${tl(trans.read_more)}</a
						>
					</p>
				</div>
			`,
		);
	}

	function render_inbox() {
		const view = useSettings.get('inbox_view');

		const content = page.state.inbox_content;

		log(`rendering view ${view}`, 'navigation', 'info', { content });
		if (!content) return;

		render(
			content,
			html`
				<div class="mini-notifications content-loading">
					<div class="loading-data-container">
						<div class="loading-data-text">
							${tl(trans.loading)}
						</div>
					</div>
				</div>
			`,
		);

		if (view == 'notifications') {
			if (page.notifications.list) {
				render_notifications(page.notifications.list);
			}

			fetch_notifications().then((notifications) =>
				render_notifications(notifications),
			);
		} else {
			if (page.messages.list) render_messages(page.messages.list);

			fetch_messages().then((messages) => render_messages(messages));
		}
	}

	queue_popup('search', search);

	// auth menu
	const token = new_auth
		.querySelector('[name="csrfmiddlewaretoken"]')
		.getAttribute('value');
	page.token = token;

	const auth_header = createRef();
	const auth_bg = createRef();
	const side = createRef();
	const next_side = createRef();

	const auth_menu = menu_tooltip(
		auth_link,
		<Tooltip theme='auth-menu-v2' />,
		{
			onShow: (instance) => {
				if (!auth.avatar) {
					notify({
						id: 'auth_broken',
						title: 'Could not open navigation menu',
						body: 'Authorisation status is invalid',
					});

					auth_menu.hide();
					return;
				}

				page.structure.notifications.setAttribute(
					'data-auth-open',
					'true',
				);

				const computed = getComputedStyle(document.body);
				const menuItemHeight = Number(
					computed
						.getPropertyValue('--menu-item-height')
						.replace('px', ''),
				);

				const update_required =
					localStorage.getItem('bleh_update_required') || 'false';

				const current = useSettings.get('navigation_items') as string[];

				let length = current.length;
				if (length < 2) length = 2;

				const showLanguage = useSettings.get('navigation_language')
					? 1
					: 0;
				const gap = 1;

				// user defined + themes + language + minis + settings
				const height =
					(length + 3 + showLanguage) * (menuItemHeight + gap) - gap;

				instance.replaceChildren(
					<>
						<Div
							className='auth-menu-v2'
							style={
								{
									'--page-height': `${height}px`,
								} as CSSProperties
							}
						>
							<Div
								className={['side', 'primary']}
								onClick={() => {
									auth_menu.hide();
								}}
							>
								<Div
									className='auth-bg-container'
									ref={auth_bg}
								>
									{!auth.avatar.endsWith(
										'818148bf682d429dc215c1705eb27b98.png',
									) && (
										<Div
											className='bg'
											style={{
												backgroundImage: `url(${avatar(
													auth.avatar,
													'avatar170s',
												)})`,
											}}
										/>
									)}
								</Div>
								<Div className='auth-menu-header'>
									<Div
										className={[
											'avatar',
											'auth-menu-avatar',
										]}
									>
										<img
											src={avatar(
												auth.avatar,
												'avatar170s',
											)}
											alt={auth.name!}
										/>
										{badges
											? create_badge(badges, true)
											: auth.pro &&
												create_badge(
													{
														type: 'user-status-subscriber',
														inbuilt: true,
													},
													true,
												)}
									</Div>
									<Div
										className='auth-menu-name'
										ref={auth_header}
									>
										<span className='at'>@</span>
										{auth.name!}
									</Div>
									<a
										className='link-block-cover-link'
										href={`${root}user/${auth.name}`}
										onClick={() => {
											auth_menu.hide();
										}}
									/>
								</Div>
							</Div>
							{bool(update_required) && (
								<Div
									className='update-available-banner'
									onClick={() => {
										prompt_for_update();
										auth_menu.hide();
									}}
								>
									<div className='update-available-inner'>
										<div className='update-container'>
											<Icon name={icons.update} />
										</div>
										<span>
											{tl(
												trans.update_available_to_install,
											)}
										</span>
									</div>
								</Div>
							)}
							<ButtonCombo>
								<Button
									menu
									href={`${root}settings`}
									onClick={() => {
										auth_menu.hide();
									}}
								>
									<Icon name={icons.edit} />
									{tl(trans.edit_profile)}
								</Button>
								{useSettings.get('starred_friend') != '' && (
									<>
										<ButtonComboSeparator />
										<Button
											menu
											chibi
											colourful
											accented
											className='starred-friend'
											href={`${root}user/${useSettings.get('starred_friend')}`}
											onClick={() => {
												auth_menu.hide();
											}}
											tooltip={
												useSettings.get(
													'starred_friend',
												) as string
											}
											data-starred='true'
										>
											<Icon name={icons.starred_friend} />
											{
												useSettings.get(
													'starred_friend',
												) as string
											}
										</Button>
									</>
								)}
							</ButtonCombo>
							<MenuSeparator />
							<div className='side' data-page='1' ref={side}>
								<NavigationPage1
									instance={auth_menu}
									side={side}
									next={next_side}
									notif_count={notif_count}
									messages_count={messages_count}
									token={token!}
								/>
								<div
									className='side-page'
									data-page='2'
									ref={next_side}
								/>
							</div>
						</Div>
					</>,
				);

				requestAnimationFrame(() => {
					load_profile_cache_externally(auth.name!).then((cache) => {
						if (cache.banner) {
							auth_bg.current.replaceChildren(
								<div
									className='bg'
									style={{
										backgroundImage: `url(${cache.banner})`,
									}}
								/>,
							);
						}

						if (cache.username) {
							auth_header.current.textContent = cache.username;
						}
					});
				});
			},

			onHide() {
				page.structure.notifications.setAttribute(
					'data-auth-open',
					'false',
				);
			},
		},
	);

	const auth_drop_menu = context_menu_tooltip(
		auth_link,
		<MenuContents>
			<Button
				menu
				href={`${root}bleh/profile?setting=navigation_items`}
				onClick={() => auth_drop_menu.hide()}
			>
				<Icon name={icons.quick_access} />
				{tl(trans.edit_quick_access)}
			</Button>
			<Button
				menu
				onClick={() => {
					copy(auth.name);
					auth_drop_menu.hide();
				}}
			>
				<Icon name={icons.copy} />
				{tl(trans.copy_username)}
			</Button>
			<MenuSeparator />
			<GenericLinkMenu
				link={`${root}user/${auth.name}`}
				copy_link={`${root}user/${auth.name}`}
				onClick={() => auth_drop_menu.hide()}
			/>
		</MenuContents>,
	);

	const container = new_auth.parentElement;
	container.parentElement.removeChild(container);
	auth_link.removeAttribute('aria-controls');
	auth_link.removeAttribute('data-disclose-hover');
	auth_link.removeAttribute('data-disclose-hover--allow-enter-open');

	auth_link.addEventListener('click', (e) => {
		const cmd = e.getModifierState('Control') || e.getModifierState('Meta');
		const new_tab = e.button === 1 || cmd;

		// only allow clicking link if new tab action
		if (!new_tab) e.preventDefault();
	});

	// mobile
	masthead.appendChild(html.node`
        <div class="mobile-controls">
            ${() => {
				const btn = html.node`
                    <a class="btn mobile-control icon" aria-checked=${
						page.type == 'inbox'
					} data-type="inbox">
                        ${tl(trans.inbox)}
                        ${
							count > 0
								? html.node`<div class="notification-count-badge"></div>`
								: ''
						}
                    </a>
                `;

				tippy(btn, {
					theme: 'mobile',
					content: html.node`
                        <div class="window-header">
                            <div class="bleh-icon" data-type="inbox" style="--icon: var(--mask)" />
                            <div class="window-title">${tl(trans.inbox)}</div>
                        </div>
                        ${setting({ id: 'inbox_view', func: render_inbox })}
                        <div class="window-content" />
                    `,
					placement: 'top',
					interactive: true,
					interactiveBorder: 10,
					trigger: 'click',
					appendTo: document.body,

					onShow(instance) {
						console.info(
							'navigation instance',
							instance,
							instance.popper,
						);
						page.state.inbox_content =
							instance.popper.querySelector('.window-content');

						render_inbox();
					},
				});

				return btn;
			}}
            ${() => {
				const btn = html.node`
                    <a class="btn mobile-control icon" aria-checked=${
						page.type == 'user' && page.name == auth.name
					} data-menu-item="profile_mobile">
                        <span class="avatar">
                            <img src=${auth.avatar} alt=${auth.name}>
                        </span>
                        ${auth.name}
                        ${
							update_required === 'true'
								? html.node`<div class="notification-count-badge"></div>`
								: ''
						}
                    </a>
                `;

				tippy(btn, {
					theme: 'mobile',
					content: html.node`
                        <div class="window-menu-items">
                            <a class="btn window-menu-item icon-r window-menu-item-big" href="${root}user/${auth.name}">
                                <span class="avatar window-menu-avatar">
                                    <img src=${avatar(
										auth.avatar,
										'avatar170s',
									)} alt=${auth.name}>
                                </span>
                                ${auth.name}
                            </a>
                            ${
								useSettings.get('starred_friend') != ''
									? html.node`
                                <a class="btn window-menu-item icon-r colourful" data-type="starred_friend" data-starred="true" href="${root}user/${useSettings.get(
									'starred_friend',
								)}">
                                    ${icon({ name: 'inherit' })}
                                    ${useSettings.get('starred_friend')}
                                </a>
                            `
									: ''
							}
                            <button class="btn window-menu-item icon-r" onclick=${() => {
								news();
							}}>
                                ${icon({ name: icons.news })}
                                ${tl(trans.news)}
                            </button>
                            ${(
								useSettings.get('navigation_items') as string[]
							).map((val) => {
								let elem;

								const formal =
									page.state.quick_access_items[val];

								if (formal.url) {
									elem = html.node`<a href=${formal.url} />`;
								} else {
									elem = html.node`<button onclick=${formal.action} />`;
								}

								elem.classList = 'btn window-menu-item icon-r';

								render(
									elem,
									html`
										${icon({ name: formal.icon })}
										${formal.name}
									`,
								);

								let count = 0;

								if (val == 'notifications') count = notif_count;
								else if (val == 'messages')
									count = messages_count;

								if (count) {
									render(
										elem,
										html`
											${icon({ name: formal.icon })}
											<div class="auth-dropdown-item-row">
												<span
													class="auth-dropdown-item-left"
												>
													${formal.name}
												</span>
												<span
													class="auth-dropdown-item-right"
												>
													${count}
												</span>
											</div>
										`,
									);
								}

								return elem;
							})}
                            <a class="btn window-menu-item icon-r" aria-checked=${
								page.type == 'bleh_settings'
							} href="${root}bleh">
                                ${icon({ name: icons.bleh_settings })}
                                ${version.brand}
                            </a>
                            <a class="btn window-menu-item icon-r" aria-checked=${
								page.type == 'settings'
							} href="${root}settings">
                                ${icon({ name: icons.settings })}
                                ${tl(trans.settings)}
                            </a>
                            <form>
                                <input type="hidden" name="csrfmiddlewaretoken" value="${token}">
                                <a class="btn window-menu-item icon-r colourful" ref=${(
									el,
								) =>
									(button =
										el)} data-menu-item="logout" href="${root}logout">
                                    ${icon({ name: icons.logout })}
                                    ${tl(trans.logout)}
                                </a>
                            </form>
                        </div>
                    `,
					placement: 'top',
					interactive: true,
					interactiveBorder: 10,
					trigger: 'click',
					appendTo: document.body,
				});

				return btn;
			}}
            ${() => {
				const btn = html.node`
                    <a class="btn mobile-control icon" aria-checked=${
						page.type == 'search'
					} data-menu-item="search">
                        ${tl(trans.search)}
                    </a>
                `;

				let search_input;

				tippy(btn, {
					theme: 'mobile',
					content: html.node`
                        <div class="window-header">
                            <div class="bleh-icon" data-type="search" style="--icon: var(--mask)" />
                            <div class="window-title">${tl(trans.search)}</div>
                        </div>
                        ${() => {
							const form = html.node`
                                <form action="${root}search" method="get">
                                    ${(search_input = input({
										name: 'q',
										func: () => {
											form.submit();
										},
									}))}
                                </form>
                            `;

							return form;
						}}
                    `,
					placement: 'top',
					interactive: true,
					interactiveBorder: 10,
					trigger: 'click',
					appendTo: document.body,

					onShow() {
						search_input.focus();
					},
				});

				return btn;
			}}
        </div>
    `);
}

interface music_status {
	next_fetch: Date;
	name: string;
	artist: string;
	album: string;
	avatar: string;
	active: boolean;
}

export async function live_status() {
	if (page.now.next_fetch && Date.now() < page.now.next_fetch) {
		return page.now;
	}

	try {
		const res = await fetch(`${root}user/${auth.name}/partial/now`);
		if (!res.ok) {
			log('failed to fetch', 'live', 'error', { res });
			return;
		}

		const dom = await res.text();
		const parser = new DOMParser();
		const doc = parser.parseFromString(dom, 'text/html');

		const intro = doc.querySelector('.user-now-intro');

		let active = true;
		if (
			intro.textContent.trim() ===
			tl(trans.last_scrobbled_replace).replace('{u}', auth.name)
		) {
			active = false;
		}

		const track = doc.querySelector('.user-now-track a');
		const links = doc.querySelectorAll('.user-now-artist-and-album a');

		const artist = links[0];
		const album = links[1];
		const avatar = doc.querySelector('.cover-art img')?.src;

		const next = new Date();
		next.setMinutes(next.getMinutes() + 1);

		page.now = {
			next_fetch: next,
			name: track.textContent.trim(),
			artist: artist.textContent.trim(),
			album: album.textContent.trim(),
			avatar,
			active,
		} as music_status;

		return page.now;
	} catch (error) {
		log('exception during fetch', 'live', 'error', { error: error });
	}
}

export async function fetch_notifications() {
	if (
		page.notifications.next_fetch &&
		Date.now() < page.notifications.next_fetch
	) {
		return page.notifications.list;
	}

	try {
		const res = await fetch(`${root}inbox/notifications`);
		if (!res.ok) {
			log('failed to fetch', 'live', 'error', { res });
			return;
		}

		const dom = await res.text();
		const parser = new DOMParser();
		const doc = parser.parseFromString(dom, 'text/html');

		const list = doc.querySelector('.inbox-notifications');

		const next = new Date();
		next.setMinutes(next.getMinutes() + 2);

		page.notifications.next_fetch = next;

		if (list) {
			page.notifications.list = list;

			return list;
		}
	} catch (error) {
		log('exception during fetch', 'live', 'error', { error: error });
	}
}

export async function fetch_messages() {
	if (page.messages.next_fetch && Date.now() < page.messages.next_fetch) {
		return page.messages.list;
	}

	try {
		const res = await fetch(`${root}inbox`);
		if (!res.ok) {
			log('failed to fetch', 'live', 'error', { res });
			return;
		}

		const dom = await res.text();
		const parser = new DOMParser();
		const doc = parser.parseFromString(dom, 'text/html');

		const list = doc.querySelector('.inbox-table tbody');

		const next = new Date();
		next.setMinutes(next.getMinutes() + 2);

		page.messages.next_fetch = next;

		if (list) {
			page.messages.list = list;

			return list;
		}
	} catch (error) {
		log('exception during fetch', 'live', 'error', { error: error });
	}
}

interface NavigationPage1Props {
	instance: TooltipInstance<ReactElement, ReactElement>;
	side: RefObject<ReactElement>;
	next: RefObject<ReactElement>;
	notif_count: number;
	messages_count: number;
	token: string;
}

function NavigationPage1({
	instance,
	side,
	next,
	notif_count,
	messages_count,
	token,
}: NavigationPage1Props) {
	const items = useSettings.get('navigation_items') as string[];

	const wrap = (
		<div className='side-page' data-page={1}>
			{items.map((val: string) => {
				let elem;

				const formal = page.state.quick_access_items[val];

				if (val == 'friends') {
					elem = (
						<ButtonCombo>
							<Button
								menu
								href={formal.url}
								onClick={() => instance.hide()}
							>
								<Icon name={formal.icon} />
								{formal.name}
							</Button>
							<ButtonComboSeparator />
							<Button
								menu
								chibi
								onClick={() => {
									next.current!.replaceChildren(
										<NavigationFriends
											instance={instance}
											side={side}
										/>,
									);
									side.current!.setAttribute(
										'data-page',
										'2',
									);
								}}
								tooltip={tl(trans.more)}
							>
								<Icon name={icons.continue} />
								{tl(trans.more)}
							</Button>
						</ButtonCombo>
					);

					return elem;
				}

				if (formal.url) {
					elem = (
						<Button
							menu
							href={formal.url}
							onClick={() => instance.hide()}
						>
							<Icon name={formal.icon} />
							{formal.name}
						</Button>
					);
				} else {
					elem = (
						<Button
							menu
							onClick={() => {
								formal.action();
								instance.hide();
							}}
						>
							<Icon name={formal.icon} />
							{formal.name}
						</Button>
					);
				}

				let count = 0;

				if (val == 'notifications') {
					count = notif_count;
				} else if (val == 'messages') {
					count = messages_count;
				}

				if (count > 0) {
					elem.replaceChildren(
						<div className='auth-dropdown-item-row'>
							<span className='auth-dropdown-item-left'>
								<Icon name={formal.icon} />
								{formal.name}
							</span>
							<span className='auth-dropdown-item-right'>
								{count}
							</span>
						</div>,
					);
				}

				return elem;
			})}
			<ButtonCombo>
				<Button
					menu
					onClick={() => toggle_theme()}
					disabled={page.subpage.startsWith('listening-report')}
				>
					<Icon name={icons.theme} />
					{tl(trans.themes.name)}
				</Button>
				<ButtonComboSeparator />
				<Button
					menu
					chibi
					onClick={() => {
						if (page.subpage.startsWith('listening-report')) return;

						next.current!.replaceChildren(
							<NavigationThemes side={side} />,
						);
						side.current!.setAttribute('data-page', '2');
					}}
					disabled={page.subpage.startsWith('listening-report')}
					tooltip={tl(trans.more)}
				>
					<Icon name={icons.continue} />
					{tl(trans.more)}
				</Button>
			</ButtonCombo>
			{useSettings.get('navigation_language') && (
				<ButtonCombo>
					<Button
						menu
						onClick={() => {
							next.current!.replaceChildren(
								<NavigationLanguages
									instance={instance}
									side={side}
								/>,
							);
							side.current!.setAttribute('data-page', '2');
						}}
					>
						<Icon name={icons.language} />
						{tl(trans.language)}
					</Button>
					<ButtonComboSeparator />
					<Button
						menu
						chibi
						onClick={() => {
							next.current!.replaceChildren(
								<NavigationLanguages
									instance={instance}
									side={side}
								/>,
							);
							side.current!.setAttribute('data-page', '2');
						}}
						tooltip={tl(trans.more)}
					>
						<Icon name={icons.continue} />
						{tl(trans.more)}
					</Button>
				</ButtonCombo>
			)}
			<ButtonCombo>
				<Button
					menu
					href={`${root}bleh/minis`}
					onClick={() => instance.hide()}
				>
					<Icon name={icons.minis} />
					{tl(trans.minis)}
				</Button>
				<ButtonComboSeparator />
				<Button
					menu
					chibi
					onClick={() => {
						news();
						instance.hide();
					}}
					tooltip={tl(trans.news)}
				>
					<Icon name={icons.news} />
					{tl(trans.news)}
				</Button>
			</ButtonCombo>
			<ButtonCombo>
				<Button
					menu
					colourful
					accented
					href={`${root}bleh`}
					onClick={() => instance.hide()}
				>
					<Icon name={icons.bleh_settings} />
					{tl(trans.settings)}
				</Button>
				<ButtonComboSeparator />
				<form className='chibi'>
					<input
						type='hidden'
						name='csrfmiddlewaretoken'
						value={token}
					/>
					<Button
						className='logout'
						href={`${root}logout`}
						colourful
						menu
						accented
						chibi
						onClick={() => instance.hide()}
						tooltip={tl(trans.logout)}
					>
						<Icon name={icons.logout} />
						{tl(trans.logout)}
					</Button>
				</form>
			</ButtonCombo>
		</div>
	);

	const simple_menu = context_menu_tooltip(
		wrap,
		<MenuContents>
			<Button
				menu
				href={`${root}bleh/profile?setting=navigation_items`}
				onClick={() => simple_menu.hide()}
			>
				<Icon name={icons.quick_access} />
				{tl(trans.edit_quick_access)}
			</Button>
		</MenuContents>,
	);

	return wrap;
}

interface NavigationFriendsProps {
	instance: TooltipInstance<ReactElement, ReactElement>;
	side: RefObject<ReactElement>;
}

function NavigationFriends({ instance, side }: NavigationFriendsProps) {
	const starred = useSettings.get('starred_friend');
	const friends = useSettings
		.get('friends')
		.filter((friend: string) => friend != starred);

	return (
		<>
			<Button
				menu
				onClick={() => {
					side.current!.setAttribute('data-page', '1');
				}}
			>
				<Icon name={icons.chevronLeft} />
				{tl(trans.back)}
			</Button>
			{starred && (
				<NavigationFriend
					name={starred as string}
					starred
					instance={instance}
				/>
			)}
			{friends.map((friend: string, i: number) => (
				<NavigationFriend name={friend} key={i} instance={instance} />
			))}
			<MenuSeparator />
			<Button
				menu
				onClick={() => {
					open_starred_friend_window();
					instance.hide();
				}}
			>
				<Icon name={icons.edit} />
				{tl(trans.edit_close_friends)}
			</Button>
		</>
	);
}

interface NavigationFriendProps {
	instance: TooltipInstance<ReactElement, ReactElement>;
	name: string;
	starred?: boolean;
}

function NavigationFriend({ instance, name, starred }: NavigationFriendProps) {
	const valid = is_sponsor(name);

	const elem = (
		<a
			href={`${root}user/${name}`}
			className={['dropdown-menu-clickable-item', 'v2']}
			onClick={() => {
				instance.hide();
			}}
		>
			<Icon name={icons.user} />
			<span>
				<span className='at'>@</span>
				{name}
			</span>
			{starred && (
				<span className={['star-icon', 'colourful']}>
					<Icon name={icons.starred_friend} />
				</span>
			)}
		</a>
	);

	load_profile_cache_externally(name).then((cache) => {
		elem.replaceChildren(
			<>
				<Icon name={icons.user} />
				{cache.username && valid ? (
					<span className='username-combo'>
						<span className='username-custom'>
							{cache.username}
						</span>
						<span className='username-original'>
							<span className='at'>@</span>
							{name}
						</span>
					</span>
				) : (
					<span>
						<span className='at'>@</span>
						{name}
					</span>
				)}
				{starred && (
					<span className={['star-icon', 'colourful']}>
						<Icon name={icons.starred_friend} />
					</span>
				)}
			</>,
		);
	});

	return elem;
}

interface NavigationThemesProps {
	side: RefObject<ReactElement>;
}

function NavigationThemes({ side }: NavigationThemesProps) {
	const uuid = crypto.randomUUID();

	useSettings.on('theme', (val) => {
		update(val as string);
	});

	const buttons: NavigationThemeElement[] = [];

	const full_theme_list = getThemes();

	const wrap = (
		<>
			<Button
				menu
				onClick={() => {
					side.current!.setAttribute('data-page', '1');
				}}
			>
				<Icon name={icons.chevronLeft} />
				{tl(trans.back)}
			</Button>
			{light_themes.map((id) => {
				const theme = full_theme_list[id];
				if (!theme) return;

				return (
					<NavigationTheme
						id={id}
						item={theme}
						list={buttons}
						onChange={update}
						uuid={uuid}
					/>
				);
			})}
			{dark_themes.map((id) => {
				const theme = full_theme_list[id];
				if (!theme) return;

				return (
					<NavigationTheme
						id={id}
						item={theme}
						list={buttons}
						onChange={update}
						uuid={uuid}
					/>
				);
			})}
		</>
	);

	function update(theme?: string) {
		if (page.subpage.startsWith('listening-report')) return;

		if (!theme) theme = useSettings.get('theme') as string;

		buttons.forEach((elem) => {
			elem.active = elem.id == theme;
		});
	}

	update();

	return wrap;
}

interface NavigationThemeProps {
	id: string;
	item: theme;
	list: ReactElement[];
	onChange: (id: string) => void;
	uuid: string;
}

type NavigationThemeElement = HTMLButtonElement & {
	id: string;
	active: boolean;
};

function NavigationTheme({
	id,
	item,
	list,
	onChange,
	uuid,
}: NavigationThemeProps) {
	let active = false;

	const elem = (
		<Button
			menu
			onClick={() => {
				useSettings.set('theme_schedule', false, uuid);
				useSettings.set('theme', id, uuid);
				onChange(id);
			}}
		>
			<Icon name={item.icon} />
			{tl(item.name)}
		</Button>
	) as NavigationThemeElement;

	list.push(elem);

	Object.defineProperty(elem, 'id', {
		get() {
			return id;
		},
	});

	Object.defineProperty(elem, 'active', {
		set(val: boolean) {
			active = val;
			update();
		},
	});

	function update() {
		elem.setAttribute('aria-selected', String(active));
	}

	return elem;
}

interface NavigationLanguagesProps {
	instance: TooltipInstance<ReactElement, ReactElement>;
	side: RefObject<ReactElement>;
}

function NavigationLanguages({ instance, side }: NavigationLanguagesProps) {
	const languages = lastfm_languages.filter((l) => l != lang);

	return (
		<>
			<Button
				menu
				onClick={() => {
					side.current!.setAttribute('data-page', '1');
				}}
			>
				<Icon name={icons.chevronLeft} />
				{tl(trans.back)}
			</Button>
			<NavigationLanguage
				code={lang}
				active
				onChange={() => {
					instance.hide();
				}}
			/>
			<MenuSeparator />
			<MenuLabel>{tl(trans.all)}</MenuLabel>
			{languages.map((code, i) => (
				<NavigationLanguage
					code={code}
					key={i}
					onChange={() => {
						if (code == 'fae') {
							useSettings.set('language', 'fae');
							window.location.reload();
						}

						instance.hide();
					}}
				/>
			))}
		</>
	);
}

interface NavigationLanguageProps {
	code: string;
	onChange: () => void;
	active?: boolean;
}

function NavigationLanguage({
	code,
	onChange,
	active,
}: NavigationLanguageProps) {
	const checkmark = createRef();

	const button = (
		<button
			name={code}
			type='submit'
			className={['dropdown-menu-clickable-item', 'v2', 'flex-button']}
			onClick={onChange}
			aria-selected={active}
			{...exclude}
		>
			<Div className='auth-dropdown-item-row'>
				<Span className='auth-dropdown-item-left'>
					<Flag
						code={(
							convert_lang_to_country[code] || code
						).toUpperCase()}
						className='small-flag'
					/>
					{get_language_name(code)}
				</Span>
				{code in lang_info && (
					<Span className='auth-dropdown-item-right'>
						<Div className='bleh-icon checkmark' ref={checkmark} />
					</Span>
				)}
			</Div>
		</button>
	);

	if (checkmark.current) {
		hover_tooltip(
			checkmark.current,
			<Tooltip>
				{tl(trans.amount_translated, {
					c: `${lang_info[code].percent}%`,
				})}
			</Tooltip>,
			{ delay: TOOLTIP_DELAY },
		);
	}

	if (active || code == 'fae') return button;

	const form = createRef();

	// TODO: maybe just use the default elements again?
	// this is really jank
	return (
		<form
			action='/i18n/setlang/'
			method='post'
			ref={form}
			onSubmit={async (e) => {
				e.preventDefault();

				useSettings.set('language', 'unset');

				const data = new FormData(form.current);

				await fetch(form.current.action, {
					method: 'POST',
					body: data,
				}).then((res) => {
					window.location.href = res.url;
				});
			}}
			{...exclude}
		>
			<input type='hidden' name='language' value={code} />
			{button}
		</form>
	);
}
