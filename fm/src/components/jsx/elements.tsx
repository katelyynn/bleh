/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { exclude } from '@/types/generic';

export function Div({ ...props }: JSX.IntrinsicElements['div']) {
	return <div {...props} {...exclude} />;
}

export function Span({ ...props }: JSX.IntrinsicElements['span']) {
	return <span {...props} {...exclude} />;
}
