/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ReactNode } from 'jsx-dom';

interface PlaceholderProps {
	face: string;
	children: ReactNode;
}

export function Placeholder({ face, children }: PlaceholderProps) {
	return (
		<div className='placeholder-block'>
			<div className='placeholder-head'>{face}</div>
			<div className='placeholder-summary'>{children}</div>
		</div>
	);
}
