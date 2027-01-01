/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page, root } from '@/build/page';
import { tl, trans } from '@/build/trans';
import { icons } from '@/components/shared/icon';
import { SeeMore, SeeMoreRow } from '@/components/text/see_more';
import { DateTime } from 'luxon';

/**
 * @returns Year to highlight or 'false' otherwise
 */
export function isWrappedEligible() {
	const month = DateTime.now().month;

	if (![1, 12].includes(month)) return false;

	if (month == 1) return DateTime.now().year - 1;

	return DateTime.now().year;
}

/**
 * @returns Last year (if January) or false otherwise
 */
export function isYearOver() {
	const month = DateTime.now().month;

	if (month != 1) return false;

	return DateTime.now().year - 1;
}

export function wrappedProfileCta() {
	const artists = page.structure.main!.querySelector(
		'#top-artists > .buffer-standard > .more-link:not([data-wrapped])',
	);

	if (artists) {
		artists.setAttribute('data-wrapped', 'true');
		replaceLinks(artists, 'artists');
	}

	const albums = page.structure.main!.querySelector(
		'#top-albums > .buffer-standard > .more-link:not([data-wrapped])',
	);

	if (albums) {
		albums.setAttribute('data-wrapped', 'true');
		replaceLinks(albums, 'albums');
	}

	const tracks = page.structure.main!.querySelector(
		'#top-tracks > .buffer-standard > .more-link:not([data-wrapped])',
	);

	if (tracks) {
		tracks.setAttribute('data-wrapped', 'true');
		replaceLinks(tracks, 'tracks');
	}
}

function replaceLinks(container: Element, type: string) {
	const link = container.querySelector('a');
	if (!link) return;

	const wrapped = isWrappedEligible();
	if (!wrapped) return;

	container.replaceWith(
		<SeeMoreRow spaceBetween spaceAbove>
			<SeeMore
				className='see-more-wrapped'
				iconPlacement='left'
				icon={icons.wrapped}
				href={`${root}user/${page.name}/library/${type}?from=${wrapped}-01-01&rangetype=year`}
			>
				{tl(trans.view_top_of_year, {
					y: <strong className='wrapped-year'>{wrapped}</strong>,
				})}
			</SeeMore>
			<SeeMore href={link.getAttribute('href')}>
				{link.textContent.trim()}
			</SeeMore>
		</SeeMoreRow>,
	);
}
