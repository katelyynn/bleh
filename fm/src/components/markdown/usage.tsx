/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans.ts';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { WithChildren } from '@/types/generic.tsx';

export function MarkdownUsage({ children }: WithChildren) {
	return <div className='markdown-usage'>{children}</div>;
}

interface MarkdownUsageItemProps {
	type: 'banner' | 'accent' | 'font';
	value?: string;
}

export function MarkdownUsageItem({ type, value }: MarkdownUsageItemProps) {
	let text = '';
	let icon = '';

	if (type == 'banner') {
		text = tl(trans.profile_banner.name) as string;
		icon = icons.banner;
	} else if (type == 'accent') {
		text = tl(trans.profile_accent.name) as string;
		icon = icons.accent;
	} else if (type == 'font') {
		text = tl(trans.display_name.name) as string;
		icon = icons.text;
	}

	return (
		<div className='markdown-usage-item'>
			<Icon name={icon} />
			<strong className='markdown-usage-type'>{text}</strong>
			<p className='markdown-usage-value'>{value}</p>
		</div>
	);
}
