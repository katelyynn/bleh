/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { auth, page, root } from '@/build/page';
import { tl, trans } from '@/build/trans';
import { Separator } from '@/components/divider/separator';
import { Div } from '@/components/jsx/elements';
import { Section } from '@/components/jsx/page';
import { card } from '@/components/minis/card';
import { collage } from '@/components/minis/collage';
import { compare } from '@/components/minis/compare';
import { pixel } from '@/components/minis/pixel';
import { plot } from '@/components/minis/plot';
import { ff } from '@/components/settings/sku';
import { new_indicator } from '@/components/shared/indicator';
import { update_page } from '@/page';
import { ReactElement, ReactNode, Ref, useRef } from 'jsx-dom';
import { html, render } from 'lighterhtml';
import { MiniAbout } from '../minis/about';

let valid_minis: Record<string, Mini>;

export interface Mini {
	name: ReactNode;
	body: ReactNode;
	onSelect: (elements: MiniElements) => void;
	by: string[];
	newRelease?: boolean;
	hideIf?: boolean;
}

export interface MiniElements {
	content: ReactElement;
	settings: ReactElement;
}

export function bleh_minis(skip = false) {
	if (!skip) {
		update_page();

		// remove error stuff cus we control this page
		page.structure.row.removeChild(page.structure.row.firstElementChild);
		page.structure.row.removeChild(page.structure.row.firstElementChild);
	}

	const params = new URLSearchParams(document.location.search);
	page.requested.profile = params.get('profile') || auth.name;
	page.requested.secondary = params.get('secondary');
	page.requested.redirect = params.get('redirect');
	page.requested.type = params.get('type');
	page.requested.timeframe = params.get('timeframe');

	const path = window.location.pathname.split('/');
	let mini = path[path.length - 1];

	if (mini == 'minis') mini = null;

	valid_minis = {
		collage: {
			name: tl(trans.collage),
			body: tl(trans.collage_description),
			onSelect: collage,
			by: ['dressupdarling'],
		},
		compare: {
			name: tl(trans.compare),
			body: tl(trans.compare_description),
			onSelect: compare,
			by: ['dressupdarling'],
		},
		plot: {
			name: tl(trans.plot.name),
			body: tl(trans.plot.body),
			onSelect: plot,
			by: ['dressupdarling'],
			newRelease: true,
		},
		card: {
			name: tl(trans.card.name),
			body: tl(trans.card.body),
			onSelect: bleh_minis_card,
			by: ['dressupdarling'],
			newRelease: true,
			hideIf: !ff('unlock_minis'),
		},
		atlas: {
			name: tl(trans.atlas?.name),
			body: tl(trans.atlas?.body),
			onSelect: bleh_minis_atlas,
			by: ['dressupdarling'],
			hideIf: !ff('unlock_minis'),
			newRelease: true,
		},
		pixel: {
			name: tl(trans.pixel?.name),
			body: tl(trans.pixel?.body),
			onSelect: bleh_minis_pixel,
			hideIf: !ff('unlock_minis'),
			by: ['dressupdarling'],
		},
		lyrics: {
			name: tl(trans.lyrics?.name),
			body: tl(trans.lyrics?.body),
			onSelect: bleh_minis_lyrics,
			by: ['dressupdarling'],
			hideIf: !ff('unlock_minis'),
		},
		rainbow: {
			name: tl(trans.rainbow?.name),
			body: tl(trans.rainbow?.body),
			onSelect: bleh_minis_rainbow,
			by: ['dressupdarling'],
			hideIf: !ff('unlock_minis'),
		},
		receipt: {
			name: tl(trans.receipt?.name),
			body: tl(trans.receipt?.body),
			onSelect: bleh_minis_receipt,
			by: ['dressupdarling'],
			hideIf: !ff('unlock_minis'),
		},
	};

	if (mini && (!valid_minis[mini] || valid_minis[mini].hideIf)) {
		render(
			page.structure.main,
			html`
				<section class="minis">
					${return_to_minis()}
					<div class="loading-data-container">
						<div class="loading-data-text error">
							${tl(trans.no_mini_found).replace('{v}', mini)}
						</div>
					</div>
				</section>
			`,
		);
		return;
	}

	render(page.structure.side, html``);

	page.avatar = '';
	page.name = page.requested.profile;
	if (page.name == auth.name) page.avatar = auth.avatar;

	if (mini) {
		page.structure.content.classList.remove('single-column');
		page.structure.main.classList.remove('in-content-view');

		page.structure.container.setAttribute('data-mini', mini);
		page.mini = mini;

		valid_minis[mini].onSelect(selectMini(mini, valid_minis[mini]));
		return;
	}

	page.structure.content.classList.add('single-column');
	page.structure.main.classList.add('in-content-view');

	render(
		page.structure.main,
		html`
			<section class="minis">
				<div class="minis-header main">
					<div class="minis-header-vertical">
						<h2 class="minis-header-text">${tl(trans.minis)}</h2>
						<p class="minis-header-body">
							${tl(trans.minis_description)}
						</p>
					</div>
					<div class="minis-header-bg" />
				</div>
				<div class="mini-list">
					${Object.entries(valid_minis).map(([id, mini]) => {
						if (mini.hideIf) return html.node``;

						return html.node`
                            <button class="btn mini" data-type=${id} data-mini=${id} onclick=${() => {
								window.history.replaceState(
									id,
									'',
									`${root}bleh/minis/${id}`,
								);

								page.structure.content.classList.remove(
									'single-column',
								);
								page.structure.main.classList.remove(
									'in-content-view',
								);

								page.structure.container.setAttribute(
									'data-mini',
									id,
								);
								page.mini = id;

								render(page.structure.main, html``);
								valid_minis[id].onSelect(
									selectMini(id, valid_minis[id]),
								);
							}}>
                                <div class="mini-icon colourful">
                                    <div class="bleh-icon" />
                                </div>
                                <div class="mini-info">
                                    <h5>${mini.name}${
										mini.newRelease ? new_indicator() : ''
									}</h5>
                                    <p>${mini.body}</p>
                                </div>
                                <div class="bleh-icon mini-arrow" style="--icon: var(--mask)" data-type="arrow-right" />
                            </button>
                        `;
					})}
				</div>
				<p class="card-tip">
					${{
						html: tl(trans.labs_cta)
							.replace(
								'{a}',
								`<a class="see-more" href="${root}labs">`,
							)
							.replace('{/a}', '</a>'),
					}}
				</p>
			</section>
		`,
	);
}

function selectMini(id: string, mini: Mini) {
	const content = useRef();
	const settings = useRef();

	page.structure.main!.replaceChildren(
		<Section className='minis'>
			{return_to_minis(id)}
			<Div
				className='minis-content'
				ref={content as Ref<HTMLDivElement>}
			/>
		</Section>,
	);

	page.structure.side!.replaceChildren(
		<>
			<Section
				className='current-mini-settings'
				ref={settings as Ref<HTMLElement>}
			/>
			<Separator />
			<MiniAbout id={id} mini={mini} />
		</>,
	);

	return {
		content: content.current,
		settings: settings.current,
	} as MiniElements;
}

function return_to_minis(mini = '') {
	return html.node`
        <div class="minis-header">
            <button class="btn mini-back-btn chibi icon-mask" data-type="prev" onclick=${() => {
				window.history.replaceState(null, '', `${root}bleh/minis`);
				bleh_minis(true);
			}}>
                ${tl(trans.prev)}
            </button>
            <div class="minis-header-vertical">
                <h2 class="minis-header-text previous">${tl(trans.minis)}</h2>
                <h2 class="minis-header-text">${
					mini ? valid_minis[mini].name : tl(trans.error)
				}</h2>
            </div>
            <div class="minis-header-bg colourful" data-mini=${mini} />
        </div>
    `;
}

function bleh_minis_card() {
	let content;
	let mini_settings;

	render(
		page.structure.main,
		html`
			<section class="minis">
				${return_to_minis('card')}
				<div class="minis-content" ref=${(el) => (content = el)} />
			</section>
		`,
	);

	render(
		page.structure.side,
		html`
			<section
				class="current-mini-settings"
				ref=${(el) => (mini_settings = el)}
			/>
			<section class="mini-faq">
				<p class="card-tip">
					${tl(trans.value_by_user, {
						v: valid_minis.card.name,
						u: valid_minis.card.by.join(','),
					})}
				</p>
			</section>
		`,
	);

	card({
		host: content,
		sidebar: mini_settings,
	});
}

function bleh_minis_pixel() {
	let content;
	let mini_settings;

	render(
		page.structure.main,
		html`
			<section class="minis">
				${return_to_minis('pixel')}
				<div
					class="minis-content pixel-content"
					ref=${(el) => (content = el)}
				/>
			</section>
		`,
	);

	render(
		page.structure.side,
		html`
			<section
				class="current-mini-settings"
				ref=${(el) => (mini_settings = el)}
			/>
			<section class="mini-faq">
				<p class="card-tip">
					${tl(trans.value_by_user, {
						v: valid_minis.pixel.name,
						u: valid_minis.pixel.by.join(','),
					})}
				</p>
			</section>
		`,
	);

	pixel({
		host: content,
		sidebar: mini_settings,
	});
}

function bleh_minis_lyrics() {
	render(
		page.structure.main,
		html` <section class="minis">${return_to_minis('lyrics')}</section> `,
	);
}

function bleh_minis_rainbow() {
	render(
		page.structure.main,
		html` <section class="minis">${return_to_minis('rainbow')}</section> `,
	);
}

function bleh_minis_atlas() {
	render(
		page.structure.main,
		html` <section class="minis">${return_to_minis('atlas')}</section> `,
	);
}

function bleh_minis_receipt() {
	render(
		page.structure.main,
		html` <section class="minis">${return_to_minis('receipt')}</section> `,
	);
}

export function render_user(name, avatar, user, replace_page = false) {
	if (avatar == '' && name != '') {
		fetch(`${root}user/${name}/tags`)
			.then(function (response) {
				console.log('returned', response, response.text);

				return response.text();
			})
			.then(function (dom) {
				const doc = new DOMParser().parseFromString(dom, 'text/html');
				console.log('DOC', doc);

				try {
					avatar = doc
						.querySelector('.header-avatar-inner-wrap img')
						.getAttribute('src');
					name = doc
						.querySelector('.header-title')
						.textContent.trim();

					if (replace_page) {
						page.avatar = avatar;
						page.name = name;
					}

					if (!user) {
						user = page.structure.main.querySelector(
							'.compare-user.focus',
						);
					}
					render(user, render_user(name, avatar, user, replace_page));
				} catch (e) {
					console.error(e);
				}
			});

		return html`
			<div class="avatar loading" />
			<strong>${name}</strong>
		`;
	}

	return html`
		<div class="avatar">
			<img
				src=${avatar}
				alt=${tl(trans.avatar_for_user).replace('{u}', name)}
			/>
		</div>
		<strong>${name}</strong>
	`;
}
