/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { SettingLabel } from '@/components/settings/provider/main.tsx';
import { exclude } from '@/types/generic';
import { ReactNode } from 'jsx-dom';

interface SettingStubProps {
	name: ReactNode;
	body?: ReactNode;
	type?: 'select' | 'input';
	children: ReactNode;
}

export function SettingStub({ name, body, type, children }: SettingStubProps) {
	return (
		<div className='setting' data-type={type} {...exclude}>
			<SettingLabel name={name} body={body} />
			{children}
		</div>
	);
}
