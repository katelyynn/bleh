/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { keys } from '@/components/settings/storage.ts';
import { is_sponsor } from '@/components/sponsor.ts';
import { WithChildren } from '@/types/generic.tsx';
import { profile_cache } from '@/types/profile.ts';
import { ReactNode } from 'jsx-dom';

/**
 * a simple @username element
 */
export function GenericUsername({ children }: WithChildren) {
	return (
		<span className='generic-username'>
			<span className='at'>@</span>
			{children}
		</span>
	);
}

interface SponsorUsernameProps {
	cache?: Record<string, profile_cache>;
	vertical?: boolean;
	children: ReactNode;
}

/**
 * fetches and displays either a sponsor username or generic username.
 * does not cause network lookups if not found, handle that yourself.
 */
export function SponsorUsername({
	cache,
	vertical,
	children,
}: SponsorUsernameProps) {
	if (!children) return;

	const name = String(children);

	if (cache == undefined) {
		cache = JSON.parse(localStorage.getItem(keys.profile_cache) || '{}');
	}

	const valid = is_sponsor(name);

	if (!cache?.[name]?.username || !valid) {
		return <GenericUsername>{name}</GenericUsername>;
	}

	return (
		<span className={['username-combo', vertical && 'username-combo-vertical']}>
			<span className='username-custom'>{cache[name].username}</span>
			<span className='username-original'>
				<span className='at'>@</span>
				{name}
			</span>
		</span>
	);
}
