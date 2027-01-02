/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { WithChildren } from '@/types/generic.tsx';
import { ReactNode } from 'jsx-dom';

export function ScrobbleForm({ children }: WithChildren) {
	return <div className='new-scrobble-form'>{children}</div>;
}

export function FormCombo({ children }: WithChildren) {
	return <div className='form-combo'>{children}</div>;
}

export function FormActions({ children }: WithChildren) {
	return <div className='form-actions'>{children}</div>;
}

interface FormInnerProps {
	span?: boolean;
	children: ReactNode;
}

export function FormInner({ span, children }: FormInnerProps) {
	return <div className={['form-inner', span && 'span']}>{children}</div>;
}

export function GenericLabel({ children }: WithChildren) {
	return <p className='generic-label'>{children}</p>;
}
