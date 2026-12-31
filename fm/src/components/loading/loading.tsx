/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { createRef, ReactNode } from 'jsx-dom';
import { Div, Span } from '../jsx/elements';
import { Icon, icons } from '../shared/icon';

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

interface LoadingStateProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	children?: ReactNode;
}

export function LoadingState({
	ref,
	children = 'Loading something awesome...',
}: LoadingStateProps) {
	return (
		<Div class='loading-state'>
			<Div class='loading-state-top'>
				<Span class='loading-state-item item1'>
					<Icon name={icons.artist} />
				</Span>
				<Span class='loading-state-item item2'>
					<Icon name={icons.album} />
				</Span>
				<Span class='loading-state-item item3'>
					<Icon name={icons.track} />
				</Span>
			</Div>
			<Div class='loading-state-bottom' ref={ref}>
				{children}
			</Div>
		</Div>
	);
}
