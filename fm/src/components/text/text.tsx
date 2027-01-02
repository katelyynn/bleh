/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Icon } from '@/components/shared/icon.tsx';
import { ReactNode } from 'jsx-dom';

interface IconLabelProps {
	icon: string;
	children: ReactNode;
}

export function IconLabel({ icon, children }: IconLabelProps) {
	return (
		<>
			<Icon name={icon} />
			{children}
		</>
	);
}
