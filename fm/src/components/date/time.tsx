/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { DateTime } from 'luxon';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips.tsx';
import { BlehElement } from '@/types/generic';

export function timeTooltip(elem: BlehElement, time: DateTime, now?: DateTime) {
	if (now) {
		hover_tooltip(
			elem,
			<Tooltip>
				{time.toRelative({ base: now })}
			</Tooltip>,
		);
	} else {
		hover_tooltip(
			elem,
			<Tooltip>
				{time.toLocaleString(DateTime.DATETIME_MED)}
			</Tooltip>,
		);
	}

	return elem;
}
