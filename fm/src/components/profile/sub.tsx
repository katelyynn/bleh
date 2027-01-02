/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Icon, icons } from '@/components/shared/icon.tsx';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips.tsx';
import { ReactNode } from 'jsx-dom';
import { colourful } from '../shared/theme';

interface SubTextPairProps {
	type: string;
	label: ReactNode;
	isText?: boolean;
	value: ReactNode;
}

export function SubTextPair({
	type,
	label,
	isText = true,
	value,
}: SubTextPairProps) {
	let icon = '';

	switch (type) {
		case 'username':
			icon = icons.username;
			break;
		case 'pronouns':
			icon = icons.pronouns;
			break;
		case 'aka':
			icon = icons.aka;
			break;
		case 'created':
			icon = icons.created;
			break;
		case 'follow':
			icon = icons.follow;
			break;
	}

	const elem = (
		<dl className={['sub-text-pair', `sub-text-${type}`]}>
			<SubTextLabel icon={icon} text={label} />
			<dd className={['sub-text-item', !isText && 'not-text']}>
				{value}
			</dd>
		</dl>
	);

	colourful(elem);

	hover_tooltip(elem, <Tooltip>{label}</Tooltip>);

	return elem;
}

interface SubTextLabelProps {
	icon: string;
	text: ReactNode;
}

function SubTextLabel({ icon, text }: SubTextLabelProps) {
	return (
		<dt className='sub-text-label'>
			<Icon name={icon} />
			<span className='sub-text-label-sr'>{text}</span>
		</dt>
	);
}

export function SubTextDot() {
	return <div className='sub-text-dot' />;
}
