/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DateTime } from 'luxon';

export type LogIdentifier =
	| 'load'
	| 'lotus'
	| 'season'
	| 'page'
	| 'page structure'
	| 'style'
	| 'profile'
	| 'settings'
	| 'sponsor'
	| string;

/**
 * Log to the console formatted
 * @param identifier Displays before the text for easier viewing
 * @param type Console type
 * @param append List of additional context, like live objects or error details
 */
export function log(
	text: string,
	identifier: LogIdentifier,
	type: 'log' | 'info' | 'error' = 'info',
	append = {},
) {
	let identifierColour = '#C8DD88';

	if (identifier == 'page structure') identifier = 'structure';

	switch (identifier) {
		case 'load':
			identifierColour = '#8CB9D9';
			break;
		case 'lotus':
			identifierColour = '#8CD9A6';
			break;
		case 'season':
			identifierColour = '#65B6D8';
			break;
		case 'page':
			identifierColour = '#E4B381';
			break;
		case 'structure':
			identifierColour = '#D88A69';
			break;
		case 'style':
			identifierColour = '#C9C678';
			break;
		case 'profile':
			identifierColour = '#D56854';
			break;
		case 'settings':
			identifierColour = '#6D6977';
			break;
		case 'sponsor':
			identifierColour = '#CE4E88';
			break;
	}

	const date = DateTime.now();
	const time = `${String(date.hour).padStart(2, '0')}:${String(date.minute).padStart(2, '0')}:${String(date.second).padStart(2, '0')}:${String(date.millisecond).padStart(3, '0')}`;

	const appending = Object.keys(append).length > 0;

	if (appending) {
		console[type](
			`%c[${time}] %c${identifier}%c ${text}`,
			'color: #777',
			`background: ${identifierColour}; display: inline-block; min-width: 70px; text-align: center; font-weight: bold; color: #000; padding: 0 4px; border-radius: 4px`,
			'color: unset',
			append,
		);
	} else {
		console[type](
			`%c[${time}] %c${identifier}%c ${text}`,
			'color: #777',
			`background: ${identifierColour}; display: inline-block; min-width: 70px; text-align: center; font-weight: bold; color: #000; padding: 0 4px; border-radius: 4px`,
			'color: unset',
		);
	}
}
