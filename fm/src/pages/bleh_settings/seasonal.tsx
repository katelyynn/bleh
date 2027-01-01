/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { page } from '@/build/page';
import { tl, trans } from '@/build/trans';
import { timeTooltip } from '@/components/date/time';
import { season } from '@/components/seasonal';
import { SettingGroup } from '@/components/settings/group.tsx';
import { SettingCheckbox } from '@/components/settings/provider/checkbox.tsx';
import { SettingInfo } from '@/components/settings/provider/info.tsx';
import { SettingRadio } from '@/components/settings/provider/radio.tsx';
import { SettingSwitch } from '@/components/settings/provider/switch.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips';
import { PanelHead } from '@/components/text/head.tsx';
import { useSeasons, useSettings } from '@/page.tsx';
import { createRef } from 'jsx-dom';
import { DateTime } from 'luxon';
import { register_skip_to } from './bleh_settings';

export function seasonal() {
	register_skip_to([]);

	const timeline = createRef();
	const current_season = createRef();
	const started = createRef();
	const ends_in = createRef();
	const next_in = createRef();

	function update() {
		const state = useSeasons.get();

		timeline.current.replaceChildren(
			<>
				<SeasonalTimeline
					current={state.current}
					prev={state.previous}
					next={state.next}
					now={state.now}
				/>
			</>,
		);

		current_season.current.children = (
			<div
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
			</div>
		);

		started.current.hidden = !state.current;
		ends_in.current.hidden = !state.current;
		next_in.current.hidden = !!state.current;

		if (state.current) {
			started.current.children = (
				<>
					{timeTooltip(
						<p>
							{state.current.start.toRelative({
								base: state.now,
							})}
						</p>,
						state.current.start,
					)}
				</>
			);
			ends_in.current.children = (
				<>
					{timeTooltip(
						<p>
							{state.current.end.toRelative({
								base: state.now,
							})}
						</p>,
						state.current.end,
					)}
				</>
			);
		} else {
			next_in.current.children = (
				<>
					{timeTooltip(
						<p>
							{state.next!.start.toRelative({
								base: state.now,
							})}
						</p>,
						state.next!.start,
					)}
				</>
			);
		}
	}

	page.structure.main!.replaceChildren(
		<>
			<section className='bleh--panel'>
				<PanelHead icon={icons.seasonal}>
					{tl(trans.seasonal_timeline)}
				</PanelHead>
				<div className='seasonal-timeline-wrapper' ref={timeline} />
				<SettingGroup>
					<SettingSwitch bind='seasonal' />
					<SettingInfo
						name={tl(trans.current_season)}
						ref={current_season}
					/>
					<SettingInfo name={tl(trans.started)} ref={started} />
					<SettingInfo name={tl(trans.ends_in)} ref={ends_in} />
					<SettingInfo name={tl(trans.next_in)} ref={next_in} />
				</SettingGroup>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.snow}>{tl(trans.particles)}</PanelHead>
				<SettingGroup>
					<SettingRadio bind='seasonal_particles' />
				</SettingGroup>
			</section>
			<section className='bleh--panel'>
				<PanelHead icon={icons.effects}>{tl(trans.effects)}</PanelHead>
				<SettingGroup>
					<SettingCheckbox bind='seasonal_overlays' />
					<SettingCheckbox bind='seasonal_masks' />
				</SettingGroup>
			</section>
		</>,
	);

	update();
	useSeasons.on(update);
}

interface SeasonalTimelineProps {
	current: season | null;
	prev?: season;
	next?: season;
	now: DateTime;
}

export function SeasonalTimeline({
	current,
	prev,
	next,
	now,
}: SeasonalTimelineProps) {
	if (!useSettings.get('seasonal') || !prev || !next) return;

	return (
		<div className='seasonal-timeline-wrap'>
			<div className='seasonal-timeline'>
				<SeasonalTimelineItem season={prev} type='prev' now={now} />
				<SeasonalTimelineItem
					season={current}
					type='current'
					now={now}
				/>
				<SeasonalTimelineItem season={next} type='next' now={now} />
			</div>
			<div className='seasonal-timeline-bar'>
				{current && (
					<div
						className={['seasonal-timeline-current', 'colourful']}
						data-season={current.id}
					/>
				)}
			</div>
		</div>
	);
}

interface SeasonalTimelineItemProps {
	season: season;
	type: 'current' | 'prev' | 'next';
	now: DateTime;
}

export function SeasonalTimelineItem({
	season,
	type,
	now,
}: SeasonalTimelineItemProps) {
	let time = (
		<p className='seasonal-desc'>{now.toLocaleString(DateTime.DATE_MED)}</p>
	);

	log('creating timeline item', 'season', 'info', { season, type });

	if (!season) {
		return (
			<div
				className={['seasonal-timeline-item']}
				data-season-type='current'
			>
				<div
					className={['seasonal-icon', 'colourful']}
					data-season='none'
				>
					<Icon data-season='none' />
				</div>
				<strong
					className={['seasonal-name', 'colourful']}
					data-season='none'
				>
					{tl(trans.seasonal.listing.none)}
				</strong>
				<p className='seasonal-desc'>{tl(trans.current)}</p>
			</div>
		);
	}

	if (type != 'current') {
		time = (
			<p className='seasonal-desc'>
				{season.start.toLocaleString(DateTime.DATE_MED)}
			</p>
		);

		hover_tooltip(
			time,
			<Tooltip>
				<div>
					{tl(trans.started)}:{' '}
					{season.start.toRelative({ base: now })}
				</div>
				<div>
					{tl(trans.ends_in)}: {season.end.toRelative({ base: now })}
				</div>
			</Tooltip>,
		);
	}

	return (
		<div className={['seasonal-timeline-item']} data-season-type={type}>
			<div
				className={['seasonal-icon', 'colourful']}
				data-season={season.id}
			>
				<Icon data-season={season.id} />
			</div>
			<strong
				className={['seasonal-name', 'colourful']}
				data-season={season.id}
			>
				{tl(trans.seasonal.listing[season.id])}
			</strong>
			{time}
			<div
				className={['seasonal-timeline-bg', 'colourful']}
				data-season={season.id}
				data-season-type={type}
			/>
		</div>
	);
}
