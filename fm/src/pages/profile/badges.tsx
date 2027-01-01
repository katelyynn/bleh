/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ff } from '@/components/settings/sku.ts';
import { useSettings } from '@/page.tsx';
import { WithChildren } from '@/types/generic.tsx';
import { createRef } from 'jsx-dom';

export function ProfileBadges({ children }: WithChildren) {
	const list = createRef();
	const refresh = ff('header_refresh');

	const elem = (
		<div
			className={[
				'profile-badges-scroller-container',
				refresh && 'header-refresh',
			]}
		>
			<div
				className={['profile-badges-scroller', refresh && 'header-refresh']}
				ref={list}
			>
				<div
					className={[
						'badges',
						'profile-badges',
						refresh && 'header-refresh',
					]}
				>
					{children}
				</div>
			</div>
		</div>
	);

	if (useSettings.get('simulate_scroll')) {
		elem.addEventListener('wheel', (e) => {
			e.preventDefault();

			if (e.deltaY > 0) {
				list.current.scrollBy({
					top: 0,
					left: +200,
					behavior: 'smooth',
				});
			} else {
				list.current.scrollBy({
					top: 0,
					left: -200,
					behavior: 'smooth',
				});
			}
		});
	} else {
		elem.classList.add('scroll-manually');
	}

	return elem;
}
