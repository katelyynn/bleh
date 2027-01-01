/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { correct_generic_combo_no_artist_child } from '@/components/music/lotus.tsx';
import { exclude } from '@/types/generic';
import { ReactNode } from 'jsx-dom';
import { Div, Span } from '../jsx/elements';

interface TopAlbumProps {
	image?: string;
	name: string;
	artist: string;
	listeners?: string | ReactNode;
	date?: string;
	tracks?: string;
	href: string;
}

export function TopAlbum({
	image,
	name,
	artist,
	listeners,
	date,
	tracks,
	href,
}: TopAlbumProps) {
	const elem = (
		<li className='artist-top-albums-item-wrap' {...exclude}>
			<Div
				className={[
					'artist-top-albums-item',
					'js-link-block',
					'link-block',
				]}
				data-kate-processed='true'
			>
				<h3 className='artist-top-albums-item-name' {...exclude}>
					<a className={['link-block-target']} href={href} {...exclude}>
						{name}
					</a>
				</h3>
				<meta itemProp='byArtist' content={artist} {...exclude} />
				{listeners && (
					<p
						className={[
							'artist-top-albums-item-aux-text',
							'artist-top-albums-item-listeners',
						]}
						{...exclude}
					>
						{listeners}
					</p>
				)}
				{(date || tracks) && (
					<p className='artist-top-albums-item-aux-text' {...exclude}>
						{date}
						{tracks && ` · ${tracks}`}
					</p>
				)}
				<Div className='media-item'>
					<Span className={['artist-top-albums-item-image', 'cover-art']}>
						{image ? (
							<img
								src={image}
								alt={name}
								loading='lazy'
								{...exclude}
							/>
						) : (
							<img className='missing-album' {...exclude} />
						)}
					</Span>
				</Div>
				<a
					className={[
						'js-link-block-cover-link',
						'link-block-cover-link',
					]}
					href={href}
					{...exclude}
				/>
			</Div>
		</li>
	);

	correct_generic_combo_no_artist_child(elem, 'artist-top-albums-item');

	return elem;
}
