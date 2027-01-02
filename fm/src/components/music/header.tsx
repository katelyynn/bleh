/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { combined_artists } from '@/build/music';
import { page, root } from '@/build/page';
import { romanise, sanitise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { Button } from '@/components/button/button.tsx';
import { MenuContents, MenuSeparator } from '@/components/menu/menu.tsx';
import { colourFromImage } from '@/components/page/colour.ts';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { context_menu_tooltip } from '@/components/shared/tooltips.tsx';
import { useSettings } from '@/page.tsx';
import { exclude } from '@/types/generic';
import { createRef } from 'jsx-dom';
import { MenuRadio } from '../settings/provider/menu/radio';
import { avatar, expand_avatar } from '../shared/avatar';
import { colourful } from '../shared/theme';
import { correct_artist, correct_item_by_artist, name_includes } from './lotus';
import { redirect } from './music';
import { SmartArtist, SmartTitle } from './smart_title';

type PageHeaderAvatarElement = HTMLDivElement & {
	image: HTMLImageElement;
	src: string;
};

interface PageHeaderAvatarProps {
	ref?: ReturnType<typeof createRef<PageHeaderAvatarElement>>;
	url?: string;
	paint?: boolean;
	type?: string;
}

export function PageHeaderAvatar({
	ref,
	url,
	paint = false,
	type,
}: PageHeaderAvatarProps) {
	const supports_gallery = ['artist', 'album'].includes(page.type);

	let link = sanitise(page.name);
	if (page.type != 'artist') {
		link = `${sanitise(page.sister)}/${sanitise(page.name)}`;
	}

	let action = 'expand';
	if (supports_gallery) {
		action = useSettings.get('default_avatar_action') as string;
	}

	const image = createRef();
	const glow = createRef();

	//const sizing = type == 'artist' ? '770x0' : 'avatar300s';
	let sizing = 'avatar300s';

	const elem = (
		<div
			className={['page-header-avatar', 'colourful']}
			onClick={() => {
				if (!url) return;

				if (action == 'expand') {
					expand_avatar(avatar(url, 'ar0'));
				} else if (action == 'gallery') {
					open(`${root}music/${redirect()}${link}/+images`);
				}
			}}
			data-type={type}
			ref={ref}
			{...exclude}
		>
			{url ? (
				<img
					src={avatar(url, sizing)}
					crossOrigin='anonymous'
					ref={image}
					{...exclude}
				/>
			) : (
				<img
					class={`missing-${page.type}`}
					crossOrigin='anonymous'
					ref={image}
					{...exclude}
				/>
			)}
			<div
				className={['page-header-avatar-glow', 'colourful']}
				ref={glow}
				{...exclude}
			/>
		</div>
	) as PageHeaderAvatarElement;

	Object.defineProperty(elem, 'image', {
		get() {
			return image.current;
		},
	});

	Object.defineProperty(elem, 'src', {
		get() {
			return url;
		},
	});

	colourFromImage(image.current, paint, [elem, glow.current]);

	const menu = context_menu_tooltip(
		elem,
		<MenuContents>
			{url && (
				<>
					<Button
						menu
						onClick={() => {
							expand_avatar(avatar(url, 'ar0'));
							menu.hide();
						}}
					>
						<Icon name={icons.expand} />
						{tl(trans.expand)}
					</Button>
					<Button
						menu
						href={avatar(url, 'ar0')}
						external
						onClick={() => menu.hide()}
					>
						<Icon name={icons.link} />
						{tl(trans.open)}
						<Icon indicator name={icons.external} />
					</Button>
				</>
			)}
			{type == 'artist' && (
				<>
					<MenuRadio bind='artist_radius' />
					<MenuRadio bind='artist_size' />
				</>
			)}
			{['album', 'track'].includes(type) && (
				<MenuRadio bind='album_radius' />
			)}
			{supports_gallery && (
				<>
					<MenuSeparator />
					<Button
						menu
						href={`${root}music/${redirect()}${link}/+images`}
						onClick={() => menu.hide()}
					>
						<Icon name={icons.gallery} />
						{page.type == 'artist'
							? tl(trans.photos)
							: tl(trans.artwork)}
					</Button>
					<Button
						menu
						href={`${root}bleh/customise`}
						onClick={() => menu.hide()}
					>
						<Icon name={icons.settings} />
						{tl(trans.settings)}
					</Button>
				</>
			)}
		</MenuContents>,
	);

	function update() {
		const theme = useSettings.get('theme') as string;

		elem.setAttribute('data-theme', theme);

		if (type != 'album' && type != 'track') {
			if (theme == 'yuzu') {
				sizing = '770x0';
			} else {
				sizing = 'avatar300s';
			}

			image.current.src = avatar(url, sizing);
		}
	}

	update();
	useSettings.on('theme', update);

	return elem;
}

export function PageHeaderDisc() {
	if (!useSettings.get('show_disc_image')) return;

	const motion = useSettings.get('reduced_motion');

	const elem = (
		<div
			className={['page-header-disc', !motion && 'motion']}
			{...exclude}
		/>
	);

	colourful(elem);

	return elem;
}

export function artist_title(header = document.body) {
	const title = header.querySelector('.header-new-title') as HTMLElement;
	title.classList.add('page-header-title');

	let title_text = title.textContent.trim();

	let has_multi = false;
	if (title_text.includes(', ') || title_text.includes('&')) has_multi = true;

	page.multi = false;

	if (!has_multi) {
		if (!useSettings.get('corrections')) {
			title.textContent = romanise(title_text);
			return;
		}

		title.textContent = romanise(correct_artist(title_text, true));
	} else {
		title_text = title_text
			.replaceAll('&', ';')
			.replaceAll(', ', ';')
			.replaceAll(';;', ';');

		for (const [key, value] of Object.entries(combined_artists)) {
			if (key == 'version') continue;

			// passing thru regex, so
			const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

			const regex = new RegExp(escaped, 'gi');

			title_text = title_text.replace(regex, value);
		}

		page.multi = true;
		title.innerHTML = '';

		const split = title_text.split(';');

		if (split.length < 2) {
			page.multi = false;

			if (!useSettings.get('corrections')) return;

			title.textContent = romanise(correct_artist(title_text, true));

			return;
		}

		split.forEach((artist, index) => {
			if (index > 0) title.innerHTML += ',';

			artist = artist.trim();

			title.appendChild(
				<a
					className='multi-artist-part'
					href={`${root}music/${redirect()}${sanitise(artist)}`}
				>
					{romanise(correct_artist(artist))}
				</a>,
			);
		});
	}
}

export function page_header_title(header = document.body) {
	page.suggest = null;

	if (
		!useSettings.get('corrections') &&
		!useSettings.get('format_guest_features') &&
		!page.multi
	) {
		return;
	}

	page.corrected = false;

	const track_title = header.querySelector('.header-new-title');
	const track_artist = header.querySelector('.header-new-crumb span');
	const artists = track_artist?.parentElement?.parentElement; // jesus

	if (!track_title) return;

	track_title.classList.add('page-header-title');
	track_title.textContent = romanise(
		correct_item_by_artist(
			track_title.textContent,
			track_artist.textContent,
		),
	);

	// correct artist
	if (track_artist) {
		track_artist.parentElement!.setAttribute(
			'href',
			`${root}music/${redirect()}${sanitise(track_artist.textContent)}`,
		);
		track_artist.textContent = romanise(
			correct_artist(track_artist.textContent),
		);
	}

	if (useSettings.get('format_guest_features')) {
		const formatted = name_includes(
			track_title.textContent,
			track_artist.textContent,
		);

		page.corrected = formatted.corrected_title != track_title.textContent;

		// combine
		track_title.replaceChildren(
			<SmartTitle
				title={formatted.song_title}
				tags={formatted.song_tags}
			/>,
		);
		artists.replaceChildren(
			<SmartArtist
				artist={formatted.song_artist}
				guests={formatted.song_guests}
				className='header-new-crumb'
			/>,
		);

		// (spotify) / (explicit) / (clean) in title
		if (formatted.song_tags.some((tag) => tag.group == 'form')) {
			page.suggest = sanitise(formatted.song_title.trim());
		}
	}
}
