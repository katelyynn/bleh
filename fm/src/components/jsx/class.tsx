/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ClassNames, className as normalise } from 'jsx-dom';

export function cl(className: ClassNames) {
	return normalise(className);
}
