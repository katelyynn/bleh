/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page, root } from '@/build/page.ts';
import { romanise, sanitise } from '@/build/tools.ts';
import { song_tag, SongTag } from '@/components/track/song_tag.tsx';
import { exclude } from '@/types/generic';
import { redirect } from './music';

interface SmartTitleProps {
	title: string;
	tags: song_tag[];
	features?: boolean;
	header?: boolean;
	grid?: boolean;
}

export function SmartTitle({
	title,
	tags,
	features,
	header,
	grid,
}: SmartTitleProps) {
	return (
		<>
			<span className='title' {...exclude}>
				<FancyTitle title={romanise(title.trim())} header={header} />
			</span>
			{tags.map((tag) => (
				<SongTag tag={tag} features={features} grid={grid} />
			))}
		</>
	);
}

interface FancyTitleProps {
	title: string;
	header?: boolean;
}

export function FancyTitle({ title, header }: FancyTitleProps) {
	const dollar =
		page.name == 'WOR$T GIRL IN AMERICA' && page.sister == 'Slayyyter';
	const brat =
		page.name.toLowerCase().startsWith('brat') &&
		page.sister.toLowerCase() == 'charli xcx';

	const elem = (
		<span className='fancy-title' {...exclude}>
			{title}
		</span>
	);

	if (dollar) {
		elem.innerHTML = elem.innerHTML.replace(
			/\$/g,
			'<i class="dollar">$</i>',
		);
	}

	if (brat && header) {
		elem.replaceChildren(
			<span className='brat' {...exclude}>
				{title}
			</span>,
		);
	}

	return elem;
}

interface SmartArtistProps {
	artist: string;
	guests: string[];
	className?: string;
}

export function SmartArtist({ artist, guests, className }: SmartArtistProps) {
	return (
		<>
			<Artist name={artist} className={className} />
			{guests.map((guest) => (
				<>
					, <Artist name={guest} className={className} />
				</>
			))}
		</>
	);
}

interface ArtistProps {
	name: string;
	className?: string;
}

function Artist({ name, className }: ArtistProps) {
	return (
		<a
			className={className}
			href={`${root}music/${redirect()}${sanitise(name)}`}
			{...exclude}
		>
			{romanise(name)}
		</a>
	);
}
