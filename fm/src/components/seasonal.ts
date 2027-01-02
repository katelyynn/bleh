/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DateTime } from 'luxon';

export interface season {
	id: string;
	start: DateTime;
	end: DateTime;
	snowflakes?: {
		state: boolean;
		count?: number;
	};
}
