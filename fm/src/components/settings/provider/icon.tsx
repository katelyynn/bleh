/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Icon } from '@/components/shared/icon.tsx';

interface SettingIconProps {
	name: string;
}

export function SettingIcon({ name }: SettingIconProps) {
	return (
		<div className='setting-icon'>
			<Icon name={name} />
		</div>
	);
}
