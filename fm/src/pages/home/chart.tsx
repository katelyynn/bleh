/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { api_key, page } from '@/build/page';
import { romanise } from '@/build/tools';
import { lang, tl, trans } from '@/build/trans';
import { Div } from '@/components/jsx/elements';
import { Section } from '@/components/jsx/page';
import {
	correct_artist,
	correct_item_by_artist,
} from '@/components/music/lotus';
import { colourFromImage } from '@/components/page/colour';
import { convertToSeeMore } from '@/components/page/see_more';
import { select } from '@/components/settings/select';
import { flag } from '@/components/shared/flag';
import { Icon, icons } from '@/components/shared/icon';
import { beta_indicator } from '@/components/shared/indicator';
import { error } from '@/types/api';
import { chart_top_tracks, chart_track } from '@/types/chart';
import { html, render } from 'lighterhtml';

export function bleh_charts() {
	if (page.subpage == 'overview') {
		const buttons = document.body.querySelectorAll(
			'.charts-header-artist-link, .charts-header-view-link',
		);

		buttons.forEach((button) => {
			button.classList.add('btn', 'big-chart-button');

			if (button.classList.contains('charts-header-artist-link')) {
				button.classList.add('primary');
			}

			button.appendChild(<Icon name={icons.chevronRight} />);
		});

		const stations = document.body.querySelectorAll('.stationlink');
		stations.forEach((station) => {
			station.classList.add('chart-station-button', 'icon-mask', 'chibi');
		});

		const tiles = document.body.querySelectorAll('.chart-tile');
		tiles.forEach((tile) => {
			const listeners = tile.querySelector(
				'.chart-tile__content__listeners',
			);
			if (!listeners) return;

			const svg = listeners.querySelector(':scope>svg'); // icon
			svg?.remove();

			const count = listeners.firstChild.nextSibling;
			count?.remove();
			listeners.insertBefore(
				<Div className='chart-tile-listeners-block'>
					<Icon name={icons.listeners} />
					{count.textContent}
				</Div>,
				listeners.firstChild,
			);
		});

		const links = document.body.querySelectorAll('.leaderboard-link');
		links.forEach((link: HTMLAnchorElement) => {
			convertToSeeMore(link);

			if (link.classList.contains('visible-xs')) {
				link.remove();
			}
		});

		const images = document.body.querySelectorAll(
			'.charts-header-thumbnail',
		);
		images.forEach((image: HTMLImageElement) => {
			image.parentElement.appendChild(
				<Div className='chart-header-thumbnail-container'>{image}</Div>,
			);
		});

		const slides = document.body.querySelectorAll('.charts-header-item');
		slides.forEach((slide) => {
			const image = slide.querySelector(
				'.charts-header-thumbnail',
			) as HTMLImageElement;

			colourFromImage(image, false, [slide]);
			slide.classList.add('colourful');
		});

		return;
	}

	const elements = page.structure.container.querySelectorAll(':scope>*');

	const panel = <Section className='charts-panel-v2' />;

	elements.forEach((e, i) => {
		if (i < 3) return;

		panel.appendChild(e);
	});

	page.structure.main.appendChild(panel);

	const rankChanges =
		page.structure.container.querySelectorAll('.rank-change');
	rankChanges.forEach((rank) => {
		const second = rank.classList[1];
		if (!second) return;

		rank.classList.add('colourful');

		rank.firstElementChild.remove();

		if (second == 'rank-change--up') {
			rank.insertBefore(<Icon name={icons.arrow_up} />, rank.firstChild);
		} else if (second == 'rank-change--down') {
			rank.insertBefore(
				<Icon name={icons.arrow_down} />,
				rank.firstChild,
			);
		} else if (second == 'rank-change--new-entry') {
			rank.insertBefore(<Icon name={icons.star} />, rank.firstChild);
		}
	});
}

function bleh_explore_charts() {
	page.structure.row.removeChild(page.structure.row.firstElementChild);
	page.structure.row.removeChild(page.structure.row.firstElementChild);

	const new_panel = html.node`
        <section class="explore-charts" />
    `;

	let content;

	new_panel.appendChild(html.node`
        <div class="charts-header top-header">
            <div class="left">

            </div>
            <div class="middle">
                <div class="sub-text">${tl(trans.charts_for)}</div>
                <h2 class="chart-heading">${{
					html: tl(trans.hot_100, { b: '<i>bleh</i>' }),
				}}${beta_indicator()}</h2>
            </div>
            <div class="right">

            </div>
            <div class="charts-header-bg" />
        </div>
        <div class="charts-content charts-row" ref=${(el) => (content = el)} />
    `);

	page.structure.main.appendChild(new_panel);

	const url = `https://ws.audioscrobbler.com/2.0/?method=chart.gettoptracks&api_key=${api_key}&format=json&limit=100`;

	render(
		content,
		html`
			<div class="loading-data-container">
				<div class="loading-data-text">
					${tl(trans.gathering_plays)}
				</div>
			</div>
		`,
	);

	fetch(url)
		.then((response) => response.json())
		.then((data: chart_top_tracks | error) => {
			if ((data as error).error) {
				data = data as error;

				render(
					content,
					html`
						<div class="loading-data-container">
							<div class="alert alert-error">${data.message}</div>
						</div>
					`,
				);
				return;
			}

			data = data as chart_top_tracks;

			render(
				content,
				html`
					<table class="weeklychart">
						<thead>
							<tr>
								<th />
								<th class="weeklychart-image-header" />
								<th>${tl(trans.listeners)}</th>
								<th>${tl(trans.scrobbles)}</th>
							</tr>
						</thead>
						<tbody>
							${data.tracks.track.map((track, index) =>
								chart_item(track, index),
							)}
						</tbody>
					</table>
				`,
			);
		});

	function chart_item(track: chart_track, index: number) {
		return html.node`
            <tr class="weeklychart-item">
                <td class="weeklychart-rank weeklychart-rank-bigger">${
					index + 1
				}</td>
                <td class="weeklychart-track-info">
                    <div class="weeklychart-track-name">
                        <a href=${track.url}>${romanise(
							correct_item_by_artist(
								track.name,
								track.artist.name,
							),
						)}</a>
                    </div>
                    <div class="weeklychart-track-artist">
                        <a href=${track.artist.url}>${romanise(
							correct_artist(track.artist.name),
						)}</a>
                    </div>
                </td>
                <td class="weeklychart-listeners">${Number(
					track.listeners,
				).toLocaleString(lang)}</td>
                <td class="weeklychart-scrobblers">${Number(
					track.playcount,
				).toLocaleString(lang)}</td>
            </tr>
        `;
	}
}

function bleh_geo_charts() {
	page.structure.row.removeChild(page.structure.row.firstElementChild);
	page.structure.row.removeChild(page.structure.row.firstElementChild);

	const new_panel = html.node`
        <section class="explore-charts" />
    `;

	const geos = [
		{
			value: 'Brazil',
			text: 'Brazil',
			flag: 'BR',
		},
		{
			value: 'United Kingdom',
			text: 'United Kingdom',
			flag: 'GB',
		},
		{
			value: 'Germany',
			text: 'Germany',
			flag: 'DE',
		},
		{
			value: 'France',
			text: 'France',
			flag: 'FR',
		},
		{
			value: 'Cape Verde',
			text: 'Cape Verde',
			flag: 'CV',
		},
		{
			value: 'Palestine',
			text: 'Palestine',
			flag: 'PS',
		},
	];

	let content;
	let selector;
	let bg;

	new_panel.appendChild(html.node`
        <div class="charts-header top-header colourful" ref=${(el) => (bg = el)}>
            <div class="left">

            </div>
            <div class="middle">
                <div class="sub-text">${tl(trans.charts_for)}</div>
                <h2 class="chart-heading chart-heading-geo">
                    ${(selector = select({
						values: geos,
						func: render_geo,
						title_func: (val) =>
							html.node`
                            <span class="language-header-chart chart-heading">
                                ${flag(val.flag, 'geo-chart-flag')}
                                <p>${val.text}</p>
                            </span>
                        `,
						hide: true,
					}))}
                </h2>
            </div>
            <div class="right">

            </div>
            <div class="charts-header-bg" />
        </div>
        <div class="charts-content" ref=${(el) => (content = el)} />
    `);

	function render_geo(val: string) {
		const flag_code = geos.find((g) => g.value == val).flag;

		colourFromImage(
			html.node`
            <img src="https://purecatamphetamine.github.io/country-flag-icons/3x2/${flag_code}.svg" />
        ` as HTMLImageElement,
			false,
			[bg],
		);

		render(content, html` ${val} `);
	}

	render_geo(selector.value);

	page.structure.main.appendChild(new_panel);

	render(
		content,
		html`
			<div class="loading-data-container">
				<div class="loading-data-text">
					${tl(trans.gathering_plays)}
				</div>
			</div>
		`,
	);
}
