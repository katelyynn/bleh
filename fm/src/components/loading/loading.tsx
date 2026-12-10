/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { createRef, ReactNode } from 'jsx-dom';
import { Div } from '../jsx/elements';

interface LoadingDataProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	type?: 'loading' | 'failed' | 'private';
	children: ReactNode;
}

export function LoadingData({
	ref,
	type = 'loading',
	children,
}: LoadingDataProps) {
	return (
		<Div class='loading-data-container'>
			<Div
				class={['loading-data-text', type != 'loading' && type]}
				ref={ref}
			>
				{children}
			</Div>
		</Div>
	);
}
