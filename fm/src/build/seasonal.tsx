/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log.ts';
import { page } from '@/build/page.ts';
import { set_storage } from '@/build/tools.ts';
import { tl, trans } from '@/build/trans.ts';
import { notify } from '@/components/dialog/notify.tsx';
import { load_chart_colours } from '@/components/music/chart.ts';
import { onIdle } from '@/components/page/idle';
import { season } from '@/components/seasonal.ts';
import { keys } from '@/components/settings/storage.ts';
import { icons } from '@/components/shared/icon.tsx';
import { useSettings } from '@/page.tsx';
import { DateTime } from 'luxon';
import { SnowfallCanvas } from '../components/seasonal/index';

export const seasonal_timer = {
	state: undefined,
};
export const stored_season = {
	id: 'none',
	new_years_eve: false,
};

interface SeasonDefinition {
	id: string;
	start: SeasonDefinitionDate;
	end: SeasonDefinitionDate;
	snowflakes?: SnowflakesDefinition;
}
interface SeasonDefinitionDate {
	month: number;
	day: number;
}
interface SnowflakesDefinition {
	state: boolean;
	count: number;
}

const seasons: SeasonDefinition[] = [
	{
		id: 'new_years',
		start: {
			month: 1,
			day: 1,
		},
		end: {
			month: 1,
			day: 14,
		},
	},
	{
		id: 'easter',
		start: {
			month: 4,
			day: 2,
		},
		end: {
			month: 4,
			day: 30,
		},
	},
	{
		id: 'pride',
		start: {
			month: 6,
			day: 1,
		},
		end: {
			month: 6,
			day: 30,
		},
	},
	{
		id: 'summer',
		start: {
			month: 7,
			day: 1,
		},
		end: {
			month: 9,
			day: 10,
		},
	},
	{
		id: 'halloween',
		start: {
			month: 9,
			day: 26,
		},
		end: {
			month: 10,
			day: 31,
		},
	},
	{
		id: 'pre_fall',
		start: {
			month: 11,
			day: 1,
		},
		end: {
			month: 11,
			day: 19,
		},
	},
	{
		id: 'fall',
		start: {
			month: 11,
			day: 20,
		},
		end: {
			month: 11,
			day: 30,
		},
		snowflakes: {
			state: true,
			count: 70,
		},
	},
	{
		id: 'christmas',
		start: {
			month: 12,
			day: 1,
		},
		end: {
			month: 12,
			day: 31,
		},
		snowflakes: {
			state: true,
			count: 140,
		},
	},
];

type listener = (state: SeasonState) => void;

type ProcessedSeason = season & {
	start: DateTime;
	end: DateTime;
};

type SeasonState = {
	now?: DateTime;
	previous?: ProcessedSeason | undefined;
	current?: ProcessedSeason | undefined;
	next?: ProcessedSeason | undefined;
};

const SEASON_CHECK_INTERVAL = 30 * 1000;

export class Seasons {
	private now: DateTime;
	private previous: ProcessedSeason | undefined;
	private current: ProcessedSeason | undefined;
	private next: ProcessedSeason | undefined;

	private listeners: listener[] = [];

	constructor() {
		log('constructing...', 'season');
		this.rebuild();

		useSettings.on('seasonal', () => this.rebuild());
		useSettings.on('seasonal_particles', () => this.apply());
		//useSettings.on('seasonal_particles_fps', () => this.rebuild());

		setInterval(() => {
			this.rebuild();
		}, SEASON_CHECK_INTERVAL);
	}

	public rebuild() {
		const state = getState();

		if (!useSettings.get('seasonal')) {
			state.current = undefined;
		}

		const current = this.current;

		this.now = state.now;
		this.previous = state.prev;
		this.current = state.current;
		this.next = state.next;

		if (this.current?.id == current?.id) return;

		this.apply();
	}

	public get() {
		return {
			now: this.now,
			previous: this.previous,
			current: this.current,
			next: this.next,
		};
	}

	private apply() {
		try {
			applySeason(this.current);
		} catch (e) {
			log('failed to apply', 'season', 'error', {
				e,
				current: this.current,
			});
		}

		this.listeners.forEach((cb) => {
			cb({
				now: this.now,
				previous: this.previous,
				current: this.current,
				next: this.next,
			});
		});

		const last_season_seen =
			localStorage.getItem(keys.last_season_seen) || '';

		if (!this.current) return;

		//console.error(this.current, this.current.id, last_season_seen);

		if (this.current.id != last_season_seen) {
			displaySeason(this.current, this.now);
		}
	}

	// members can subscribe to seasonal changes
	// and receive the new value
	public on(callback: listener) {
		this.listeners.push(callback);
	}
}

function applySeason(current?: ProcessedSeason) {
	if (!current || useSettings.get('seasonal_particles') == 'none') {
		if (page.state.snow && page.state.snowCanvas) {
			page.state.snowCanvas.updateOptions({
				count: 0,
			});
			page.state.snowCanvas.stop();
			page.state.snowflakes = 0;
			page.state.snow.classList.remove('active');
		}
	}

	if (!current) {
		document.body.removeAttribute('data-bleh--season');

		return;
	}

	log(`applying ${current.id}`, 'season', 'info', { current });
	document.body.setAttribute('data-bleh--season', current.id);

	const decrease = useSettings.get('seasonal_particles') == 'less';

	if (
		page.state.snowflakes == current.snowflakes?.count &&
		page.state.snowflakes_decrease == decrease
	) {
		return;
	}

	if (
		current.snowflakes?.state &&
		useSettings.get('seasonal_particles') != 'none'
	) {
		page.state.snowflakes = current.snowflakes.count;
		page.state.snowflakes_decrease = decrease;

		log('let the snow start!', 'season');
		prepareSnow();
		page.state.snow.classList.add('active');

		const snowflakes_enabled = true;
		let snowflakes_count = current.snowflakes.count || 0;

		if (decrease && snowflakes_count > 10) {
			snowflakes_count *= 0.45;
		}

		if (page.mobile && snowflakes_count > 10) snowflakes_count *= 0.5;

		beginSnowflakes(snowflakes_enabled, snowflakes_count);
	}
}

function displaySeason(current: season, now: DateTime) {
	set_storage(keys.last_season_seen, current.id);
	load_chart_colours();

	notify({
		id: 'new_season',
		title: tl(trans.new_season),
		body: tl(trans.value_for_time, {
			v: tl(trans.seasonal.listing[current.id]),
			time: current.end.toRelative(now),
		}),
		icon: icons.seasonal,
		persist: true,
	});
}

function getState(now = DateTime.local()) {
	//now = DateTime.fromISO('2026-11-25');
	const year = now.year;

	const seasons = resolveSeasons(now);

	seasons.sort((a, b) => a.start.toMillis() - b.start.toMillis());

	const current = seasons.find((season) => season.current) || undefined;

	let prev: ProcessedSeason | undefined;
	let next: ProcessedSeason | undefined;

	if (current) {
		const index = seasons.findIndex((season) => season.id == current.id);

		prev = seasons[index - 1] || undefined;
		next = seasons[index + 1] || undefined;

		if (!prev) {
			const last = seasons[seasons.length - 1];
			prev = {
				...last,
				start: processDate(last.start, 'start', year - 1),
				end: processDate(last.end, 'end', year - 1),
			};
		}

		if (!next) {
			const first = seasons[0];
			next = {
				...first,
				start: processDate(first.start, 'start', year + 1),
				end: processDate(first.end, 'end', year + 1),
			};
		}
	} else {
		next = seasons.find((season) => now < season.start) || undefined;

		if (!next) {
			const first = seasons[0];
			next = {
				...first,
				start: processDate(first.start, 'start', year + 1),
				end: processDate(first.end, 'end', year + 1),
			};
		}

		const index = seasons.findIndex((season) => season.id == next!.id);

		prev = seasons[index - 1] || seasons[seasons.length - 1];
	}

	return {
		now,
		current,
		prev,
		next,
	};
}

function resolveSeasons(now = DateTime.local()) {
	const year = now.year;

	return seasons.map((season) => {
		const start = processDate(season.start, 'start', year);
		const end = processDate(season.end, 'end', year);

		const current = now >= start && now <= end;

		return {
			...season,
			start,
			end,
			current,
		};
	});
}

interface Date {
	month: number;
	day: number;
	hour?: number;
	minute?: number;
	second?: number;
}

function processDate(date: Date, type: 'start' | 'end', year: number) {
	let hour = date.hour || 0;
	let minute = date.minute || 0;
	let second = date.second || 0;

	if (type == 'end' && !date.hour && !date.minute && !date.second) {
		hour = 23;
		minute = 59;
		second = 59;
	}

	return DateTime.fromObject(
		{
			year,
			month: date.month,
			day: date.day,
			hour,
			minute,
			second,
		},
		{
			zone: 'local',
		},
	);
}

function prepareSnow() {
	if (page.state.snow) return;

	page.state.snow = <canvas className='snow-container' />;
	document.body.appendChild(page.state.snow);
}

export interface SnowfallCanvasOptions {
	count: number;
	minRadius: number;
	maxRadius: number;
	minSpeed: number;
	maxSpeed: number;
	wind: number;
	color: string;
	opacity: number;
}

function pageLoad(): Promise<void> {
	if (document.readyState == 'complete') return Promise.resolve();

	return new Promise((resolve) => {
		window.addEventListener('load', () => resolve(), { once: true });
	});
}

async function beginSnowflakes(enabled: boolean, count: number) {
	if (!enabled) {
		page.state.snowCanvas?.updateOptions({
			count: 0,
		});
		page.state.snowCanvas?.stop();
		return;
	}

	page.state.snowCanvas?.stop();

	await pageLoad();

	onIdle(() => {
		page.state.snowCanvas = new SnowfallCanvas(
			page.state.snow as HTMLCanvasElement,
			{
				count,
				minRadius: 1.3,
				maxRadius: 6,
				minSpeed: 0.05,
				maxSpeed: 1.7,
				wind: 0.03,
				color: '#fff',
				opacity: 0.4,
			},
		);

		page.state.snowCanvas.start();
	});
}
