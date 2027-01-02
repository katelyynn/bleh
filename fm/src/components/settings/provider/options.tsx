/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { SettingLabel } from '@/components/settings/provider/main.tsx';
import { ReactNode } from 'jsx-dom';

interface SettingOptionsProps {
	id?: string;
	name: ReactNode;
	body?: ReactNode;
	children: ReactNode;
}

export function SettingOptions({
	id,
	name,
	body,
	children,
}: SettingOptionsProps) {
	return (
		<div className='setting' data-type='options' id={id}>
			<SettingLabel name={name} body={body} />
			<div className='primary-selections'>{children}</div>
		</div>
	);
}

export function SettingOptionsSeparator() {
	return <div className='primary-selection-sep' />;
}
