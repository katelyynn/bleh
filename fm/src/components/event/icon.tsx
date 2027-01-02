/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

interface EventSmallCalendarProps {
	month: string;
	day: string;
}

export function EventSmallCalendar({ month, day }: EventSmallCalendarProps) {
	return (
		<time className='events-list-item-date-icon'>
			<span className='events-list-item-date-icon-month'>{month}</span>
			<span className='events-list-item-date-icon-day'>{day}</span>
		</time>
	);
}
