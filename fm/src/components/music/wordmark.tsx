/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { romanise } from '@/build/tools';
import { useSettings } from '@/page';
import { createRef } from 'jsx-dom';
import { correct_artist } from './lotus';

export const validWordmarks: Record<string, string> = {
	'ariana grande': 'ariana',
	brakence: 'brakence',
	'camila cabello': 'camila',
	'charli xcx': 'charli',
	'denzel curry': 'denzel',
	'don toliver': 'don',
	future: 'future',
	'j. cole': 'jcole',
	'juice wrld': 'juice',
	nirvana: 'nirvana',
	slayyyter: 'slayyyter',
	'taylor swift': 'taylor',
	'tiffany day': 'tiff',
	glaive: 'glaive',
	'sabrina carpenter': 'sabrina',
	'playboi carti': 'carti',
	julie: 'julie',
	'olivia rodrigo': 'olivia',
	'chappell roan': 'chappell',
	'tate mcrae': 'tate',
	'harry styles': 'harry',
	jennie: 'jennie',
	'tame impala': 'impala',
	'bruno mars': 'bruno',
	'jhené aiko': 'jheneaiko',
	'justin bieber': 'justin',
	katseye: 'katseye',
	skepta: 'skepta',
	gunna: 'gunna',
	offset: 'offset',
	eminem: 'eminem',
	illit: 'illit',
	'le sserafim': 'sserafim',
	bts: 'bts',
	lisa: 'lisa',
	ninajirachi: 'ninajirachi',
	'a$ap rocky': 'rocky',
	'21 savage': '21',
	'billie eilish': 'billie',
	'miley cyrus': 'miley',
	tyla: 'tyla',
	'morgan wallen': 'wallen',
	'ice spice': 'icespice',
	'baby keem': 'keem',
	dababy: 'dababy',
	'young thug': 'thug',
	dave: 'dave',
	'travi$ scott': 'scott',
	beabadoobee: 'bea',
	'girl in red': 'girlinred',
	'the kid laroi': 'laroi',
	aespa: 'aespa',
	wisp: 'wisp',
	'maroon 5': 'maroon',
	'foo fighters': 'foo',
	'red hot chili peppers': 'peppers',
	'pearl jam': 'pearl',
	'green day': 'green',
	'the smashing pumpkins': 'pumpkins',
	'american football': 'americanfootball',
	beyoncé: 'beyonce',
	'britney spears': 'britney',
	'cardi b': 'cardi',
	"destiny's child": 'destinyschild',
	'doja cat': 'dojacat',
	jade: 'jadethirwall',
	'linkin park': 'linkinpark',
	'mariah carey': 'mariah',
	'twenty one pilots': 'top',
	'zara larsson': 'zara',
	pinkpantheress: 'pink',
};

export const longWordmarks = [
	'ariana',
	'jcole',
	'sabrina',
	'carti',
	'denzel',
	'julie',
	'camila',
	'justin',
	'harry',
	'chappell',
	'olivia',
	'billie',
	'21',
	'tyla',
	'wallen',
	'icespice',
	'thug',
	'cactusjack',
	'scott',
	'sserafim',
	'jennie',
	'girlinred',
	'mariah',
];

// these are excluded from inversion in light theme
const colouredWordmarks = [
	'travi$',
	'nirvana',
	'slayyyter',
	'jennie',
	'ninajirachi',
	'icespice',
	'sabrina',
];

export function retrieveWordmark(name: string) {
	if (name.toLowerCase() in validWordmarks) {
		return `https://katelyynn.github.io/artist-wordmarks/${validWordmarks[name.toLowerCase()]}.webp?2`;
	}
}

interface WordmarkProps {
	name: string;
	small?: boolean;
	smallest?: boolean;
}

export function Wordmark({ name, small, smallest }: WordmarkProps) {
	const wordmark = retrieveWordmark(name);
	const enabled = useSettings.get('artist_wordmarks');

	if (!wordmark || !enabled) return romanise(correct_artist(name));

	const long = longWordmarks.includes(validWordmarks[name.toLowerCase()]);
	const coloured = colouredWordmarks.includes(
		validWordmarks[name.toLowerCase()],
	);

	const image = createRef();

	const elem = (
		<span className='artist-wordmark'>
			<img
				className={[
					'artist-wordmark-image',
					long && 'is-long',
					small && 'prefer-smaller',
					smallest && 'prefer-smallest',
					coloured && 'is-coloured',
				]}
				src={wordmark}
				ref={image}
				alt={name}
			/>
		</span>
	);

	function update() {
		elem.setAttribute(
			'data-theme-type',
			useSettings.get('theme_type') as string,
		);
		image.current.setAttribute(
			'data-theme-type',
			useSettings.get('theme_type') as string,
		);
	}

	update();
	useSettings.on('theme_type', update);

	return elem;
}
