/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { root } from '@/build/page';

interface MentionProps {
	user: string;
}

export function Mention({ user }: MentionProps) {
	return (
		<a className='mention' href={`${root}user/${user}`}>
			<span className='at'>@</span>
			{user}
		</a>
	);
}
