/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ReactNode } from 'jsx-dom';

export type AvatarDecorationType = 'anger' | 'crown' | 'question' | undefined;

export const decorations = {
	anger: 'Anger',
	crown: 'Crown',
	question: '?',
};

interface AvatarDecorationProps {
	type?: AvatarDecorationType;
	children: ReactNode;
}

export function AvatarDecoration({ type, children }: AvatarDecorationProps) {
	return (
		<div className='avatar-decoration-container'>
			{children}
			<div className='avatar-decoration' data-type={type} />
		</div>
	);
}
