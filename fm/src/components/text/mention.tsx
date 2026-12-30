/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { root } from '@/build/page';

interface MentionProps {
	user: string;
}

export function Mention({ user }: MentionProps) {
	return (
		<a class='mention' href={`${root}user/${user}`}>
			<span class='at'>@</span>
			{user}
		</a>
	);
}
