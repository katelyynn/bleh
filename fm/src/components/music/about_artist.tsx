/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { auth, page, root } from '@/build/page';
import { romanise, sanitise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { correct_artist } from '@/components/music/lotus';
import { redirect } from '@/components/music/music';
import { avatar } from '@/components/shared/avatar';
import { bleh_tags_mini } from '@/pages/tag';
import { Button } from '../button/button';
import { Div } from '../jsx/elements';
import { Icon, icons } from '../shared/icon';
import { SubText } from '../text/sub';
import { Wordmark } from './wordmark';

export function aboutArtist() {
	const legacy_container = page.structure.main.querySelector('.about-artist');
	if (!legacy_container) return;

	const image = legacy_container.querySelector(
		'.gallery-preview-image--0 img',
	) as HTMLImageElement;
	const listeners = legacy_container.querySelector('.about-artist-listeners');
	const tags = legacy_container.querySelector(
		'.about-artist-tags',
	) as HTMLElement;

	const wiki = legacy_container.querySelector('.wiki-block.visible-lg');
	if (wiki) {
		wiki.classList.remove('visible-lg');
		wiki.classList.add('about-artist-wiki');
	}

	const about_artist_container = legacy_container.parentElement;
	about_artist_container.classList.add('about-artist-container');

	bleh_tags_mini(tags);

	about_artist_container.replaceChildren(
		<Div className='about-artist-panel'>
			<Div className='about-artist-avatar'>
				{image ? (
					<img src={avatar(image.src, 'avatar300s')} />
				) : (
					<img className='missing-artist' />
				)}
			</Div>
			<Div className='about-artist-info'>
				<SubText>{tl(trans.about)}</SubText>
				<a
					className='about-artist-name'
					href={`${root}music/${redirect()}${sanitise(page.sister)}`}
				>
					<Wordmark name={page.sister} />
				</a>
				{listeners && (
					<div className='about-artist-listeners'>
						<Icon name={icons.listeners} />
						{listeners.firstChild.textContent.trim()}
					</div>
				)}
				{tags}
				{wiki}
				<a
					className='link-block-cover-link'
					href={`${root}music/${redirect()}${sanitise(page.sister)}`}
				/>
			</Div>
			<Div className='about-artist-actions'>
				<Button
					className='about-artist-action'
					href={`${root}music/${redirect()}${sanitise(page.sister)}/+tracks`}
					chibi
					tooltip={tl(trans.artists_top_tracks, {
						a: romanise(correct_artist(page.sister)),
					})}
					tooltipConfig={{ placement: 'bottom' }}
				>
					<Icon name={icons.tracks} />
					{tl(trans.artists_top_tracks, {
						a: romanise(correct_artist(page.sister)),
					})}
				</Button>
				{auth.name && (
					<Button
						className='about-artist-action'
						href={`${root}user/${auth.name}/library/music/${redirect()}${sanitise(page.sister)}`}
						chibi
						tooltip={tl(trans.explore_in_library)}
						tooltipConfig={{ placement: 'bottom' }}
					>
						<Icon name={icons.library} />
						{tl(trans.explore_in_library)}
					</Button>
				)}
			</Div>
		</Div>,
	);

	page.structure.side.appendChild(about_artist_container);
}
