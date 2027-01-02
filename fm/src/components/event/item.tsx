/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { root } from '@/build/page.ts';
import { copy, romanise, sanitise } from '@/build/tools.ts';
import { tl, trans } from '@/build/trans.ts';
import { Button } from '@/components/button/button.tsx';
import { correct_artist } from '@/components/music/lotus.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips.tsx';
import { WithChildren } from '@/types/generic.tsx';
import { ReactElement, ReactNode } from 'jsx-dom';
import { DateTime } from 'luxon';

export type attendance = 'going' | 'maybe';

export interface EventItemProps {
	date: string;
	title: string;
	artists?: string[];
	venue: string;
	city: string;
	country?: string;
	attendance?: attendance;
	attendance_text?: string;
	attendance_count?: string;
	interested_count?: string;
	avatars?: ReactNode[];
	href: string;
	cancelled?: boolean;
}

export function EventItem({
	date,
	title,
	artists,
	venue,
	city,
	country,
	attendance,
	attendance_text,
	attendance_count,
	interested_count,
	avatars,
	href,
	cancelled,
}: EventItemProps) {
	return (
		<div className={['event-item', cancelled && 'event-item-cancelled']}>
			<div className={['event-item-top']}>
				<div className='event-item-date'>
					<Icon name={icons.events} identifier='event-item' />
					<p className='event-item-date-text'>
						{DateTime.fromISO(date).toLocaleString(
							DateTime.DATE_MED_WITH_WEEKDAY,
						)}
					</p>
					<div className='event-item-dot' />
					<p className='event-item-date-text'>
						{DateTime.fromISO(date).toRelative({ style: 'short' })}
					</p>
					{cancelled && (
						<>
							<div className='event-item-dot' />
							<p className='event-item-date-text'>
								{tl(trans.cancelled)}
							</p>
						</>
					)}
				</div>
				{(attendance_count != null || avatars) && (
					<div className={['event-item-aside']}>
						{avatars && (
							<div className='event-item-attendees'>
								{avatars.map((avatar) => {
									const inner = avatar?.querySelector(
										'img',
									) as HTMLImageElement;
									if (!avatar || !inner) return;

									const title =
										inner.getAttribute('title') ||
										inner.getAttribute('alt') ||
										'';

									inner.removeAttribute('title');

									if (!title) {
										return avatar;
									}

									hover_tooltip(
										avatar as ReactElement,
										<Tooltip>{title}</Tooltip>,
									);

									return avatar;
								})}
							</div>
						)}
						{attendance_count != null && (
							<div className='event-item-count'>
								<Icon name={icons.users} />
								{attendance_count}
							</div>
						)}
						{interested_count != null && (
							<div className='event-item-count'>
								<Icon name={icons.maybe} />
								{interested_count}
							</div>
						)}
					</div>
				)}
			</div>
			<div className={['event-item-middle']}>
				<h1 className='event-item-title'>
					<a className='event-item-title-link' href={href}>
						{title}
					</a>
				</h1>
				{artists && (
					<h2 className='event-item-artists'>
						{artists.map((artist, i) => (
							<>
								<a
									className='event-item-artist'
									href={`${root}music/${sanitise(artist)}`}
									key={i}
								>
									{romanise(correct_artist(artist))}
								</a>
								{i < artists.length - 1 && ', '}
							</>
						))}
					</h2>
				)}
			</div>
			<div className={['event-item-bottom']}>
				<div className='event-item-location'>
					<Icon name={icons.location} />
					<p className='event-item-location-name'>
						<span className='event-item-venue'>{venue}</span>,{' '}
						<span className='event-item-city'>
							{city}
							{country && `, ${country}`}
						</span>
					</p>
				</div>
				<div className='event-item-buttons'>
					<Button onClick={() => copy(`https://www.last.fm${href}`)}>
						<Icon name={icons.link} />
						{tl(trans.copy)}
					</Button>
					<Button
						href={href}
						primary={!!attendance}
						colourful
						className={`event-${attendance}`}
					>
						<Icon
							name={
								attendance ? icons[attendance] : icons.calendar
							}
						/>
						{attendance == 'going'
							? tl(trans.going)
							: attendance == 'maybe'
								? tl(trans.interested)
								: tl(trans.view)}
					</Button>
				</div>
			</div>
		</div>
	);
}

export function EventList({ children }: WithChildren) {
	return <div className='event-item-list'>{children}</div>;
}
