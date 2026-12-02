/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { html, render } from 'lighterhtml';
import { page, root } from '@/build/page';
import { sanitise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { avatar } from '@/components/shared/avatar';
import { correct_artist } from '@/components/music/lotus';
import { redirect } from '@/components/music/music';
import { bleh_tags_mini } from '@/pages/tag';
import { SubText } from '../text/sub';
import { Wordmark } from './wordmark';
import { Icon, icons } from '../shared/icon';

export function bleh_about_artist() {
	const legacy_container = page.structure.main.querySelector('.about-artist');
	if (!legacy_container) return;

	const image = legacy_container.querySelector(
		'.gallery-preview-image--0 img',
	) as HTMLImageElement;
	const listeners = legacy_container.querySelector('.about-artist-listeners');
	const tags = legacy_container.querySelector('.about-artist-tags') as HTMLElement;

	const wiki = legacy_container.querySelector('.wiki-block.visible-lg');
	if (wiki) {
		wiki.classList.remove('visible-lg');
		wiki.classList.add('about-artist-wiki');
	}

	const about_artist_container = legacy_container.parentElement;
	about_artist_container.classList.add('about-artist-container');

	bleh_tags_mini(tags);

	about_artist_container.replaceChildren(
		<div class='about-artist-panel'>
			<div class='about-artist-avatar'>
				{image ? (
					<img src={avatar(image.src, 'avatar300s')} />
				) : (
					<img class='missing-artist' />
				)}
			</div>
			<div class='about-artist-info'>
				<SubText>
					{tl(trans.about)}
				</SubText>
				<a class='about-artist-name' href={`${root}music/${redirect()}${sanitise(page.sister)}`}>
					<Wordmark name={page.sister} />
				</a>
				{listeners && (
					<div class='about-artist-listeners'>
						<Icon name={icons.listeners} />
						{listeners.firstChild.textContent.trim()}
					</div>
				)}
				{tags}
				{wiki}
				<a class='link-block-cover-link' href={`${root}music/${redirect()}${sanitise(page.sister)}`} />
			</div>
		</div>
	);

	page.structure.side.appendChild(about_artist_container);
}
