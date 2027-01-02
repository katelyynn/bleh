/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { auth, root } from '@/build/page';
import { romanise, sanitise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { symbol } from '@/main';
import { useSettings } from '@/page';
import { exclude } from '@/types/generic';
import { createRef, ReactElement, ReactNode } from 'jsx-dom';
import { Button } from '../button/button';
import { Div } from '../jsx/elements';
import { MenuContents } from '../menu/menu';
import {
	correct_artist,
	correct_item_by_artist,
	name_includes,
} from '../music/lotus';
import { redirect } from '../music/music';
import { SmartArtist, SmartTitle } from '../music/smart_title';
import { TrackElement, TrackMenu } from '../music/track';
import { Icon, icons } from '../shared/icon';
import {
	context_menu_tooltip,
	hover_tooltip,
	menu_tooltip,
	Tooltip,
} from '../shared/tooltips';
import { TrackMenuPreview } from './preview';

interface TracklistProps {
	art?: boolean;
	children?: ReactNode;
}

export function Tracklist({ art = true, children }: TracklistProps) {
	return (
		<table
			className={[
				'chartlist',
				'chartlist--with-artist',
				art && 'chartlist--with-image',
			]}
			{...exclude}
		>
			<tbody {...exclude}>{children}</tbody>
		</table>
	);
}

interface TrackProps {
	name: string;
	artist: string;
	album?: string;
	art?: string;
	url: string;
	active?: boolean;
	margin?: boolean;
	requestClose?: () => void;
}

export function Track({
	name,
	artist,
	album,
	art,
	url,
	active,
	margin = true,
	requestClose,
}: TrackProps) {
	const trackName = createRef();
	const artists = createRef();

	const coverArt = createRef();
	const more = createRef();
	const albumLink = createRef();

	const elem = (
		<tr
			className={[
				'chartlist-row',
				active && 'chartlist-row--now-scrobbling',
				!margin && 'no-side-margin',
			]}
			data-show-album-text={String(album && active)}
			data-album-name-location='column'
			data-has-bar='false'
			{...exclude}
		>
			<td className='chartlist-image' {...exclude}>
				<a href={url} className='cover-art' ref={coverArt} {...exclude}>
					{art ? (
						<img src={art} alt={name} loading='lazy' {...exclude} />
					) : (
						<img className='missing-track' {...exclude} />
					)}
				</a>
			</td>
			<Div
				className='track-info'
				data-track-layout='column'
				data-album-name-location='column'
			>
				<td className='chartlist-name' {...exclude}>
					<a href={url} ref={trackName} data-name={name} {...exclude}>
						{romanise(correct_item_by_artist(name, artist))}
					</a>
				</td>
				<td className='chartlist-artist' ref={artists} {...exclude}>
					<a
						href={`${root}music/${redirect()}${sanitise(artist)}`}
						{...exclude}
					>
						{romanise(correct_artist(artist))}
					</a>
				</td>
				{album && (
					<td
						className={['chartlist-album', 'custom-album-text']}
						{...exclude}
					>
						<a
							href={`${root}music/${redirect()}${sanitise(artist)}/${sanitise(album)}`}
							ref={albumLink}
							{...exclude}
						>
							{romanise(correct_item_by_artist(album, artist))}
						</a>
					</td>
				)}
			</Div>
			<td className='more-button-wrapper' {...exclude}>
				<Button
					className='track-more-button'
					tooltip={tl(trans.more)}
					ref={more}
				>
					<Icon name={icons.more} />
					{tl(trans.more)}
				</Button>
			</td>
		</tr>
	) as TrackElement;

	// avoids checking
	elem[symbol] = true;

	let preview: ReactElement;

	if (useSettings.get('format_guest_features')) {
		trackName.current.classList.add('smart-title');
		artists.current.classList.add('smart-artist');

		const formatted = name_includes(name, artist);

		trackName.current.replaceChildren(
			<SmartTitle
				title={formatted.song_title}
				tags={formatted.song_tags}
			/>,
		);
		artists.current.replaceChildren(
			<SmartArtist
				artist={formatted.song_artist}
				guests={formatted.song_guests}
			/>,
		);

		preview = (
			<TrackMenuPreview
				image={art}
				name={formatted.song_title}
				artist={artists.current.querySelector('a')?.textContent}
				tags={formatted.song_tags}
				album={album}
			/>
		);
	}

	const menu_contents = (
		<MenuContents>
			{preview}
			<TrackMenu
				track={elem}
				name={trackName.current as HTMLAnchorElement}
				artist={romanise(correct_artist(artist))}
				album={romanise(correct_item_by_artist(album, artist))} // this is incorrect
				albumArtist={romanise(correct_artist(artist))} // this is incorrect
				alt={romanise(correct_item_by_artist(album, artist))}
				timestamp={undefined}
				albumLink={albumLink.current as HTMLAnchorElement}
				isAlbum={false}
				canEdit={false}
				canCopyScrobble={false}
				canDelete={false}
				isOwnProfile={false}
				user={auth.name}
				playContainer={undefined}
				bulkEdit={undefined}
				requestClose={close_menus}
			/>
		</MenuContents>
	);

	const menu = menu_tooltip(more.current, menu_contents);
	const ctx_menu = context_menu_tooltip(elem, menu_contents);

	function close_menus() {
		if (menu.is_mounted) menu.hide();
		if (ctx_menu.is_mounted) ctx_menu.hide();

		requestClose?.();
	}

	if (art && album) {
		hover_tooltip(
			coverArt.current,
			<Tooltip>
				{romanise(correct_item_by_artist(album, artist))}
			</Tooltip>,
		);
	}

	return elem;
}
