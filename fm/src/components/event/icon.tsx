/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

interface EventSmallCalendarProps {
	month: string;
	day: string;
}

export function EventSmallCalendar({ month, day }: EventSmallCalendarProps) {
	return (
		<time class='events-list-item-date-icon'>
			<span class='events-list-item-date-icon-month'>{month}</span>
			<span class='events-list-item-date-icon-day'>{day}</span>
		</time>
	);
}
