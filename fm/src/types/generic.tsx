/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ScreenSize } from '@/components/responsive/responsive';
import { ClassNames, createRef, ReactElement, ReactNode } from 'jsx-dom';

export type BlehElement = HTMLElement | ReactElement;

export type WithChildren<T extends keyof JSX.IntrinsicElements = 'div'> = {
	className?: ClassNames;
	ref?: ReturnType<typeof createRef<HTMLElement>>;
	children?: ReactNode;
	hideBelow?: ScreenSize;
	shrinkBelow?: ScreenSize;
	showAbove?: ScreenSize;
} & Omit<JSX.IntrinsicElements[T], 'ref'>;

export const exclude = { 'data-florence-exclude': '' };

export const avoidPasswords = {
	'data-protonpass-ignore': '',
	autocomplete: 'off',
	'data-1p-ignore': '',
	'data-bwignore': '',
	'data-form-type': 'other',
};
