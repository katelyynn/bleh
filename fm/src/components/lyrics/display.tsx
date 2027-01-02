/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { page } from '@/build/page';
import { lazy } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { createRef, ReactElement } from 'jsx-dom';
import { Icon, icons } from '../shared/icon';
import { PanelHead } from '../text/head';
import { LyricsSnippet, LyricsSnippetPlaceholder } from './lyrics';
import { getLyrics, LrcLibResponse } from './retrieve';

export async function showLyrics() {
	const saved = page.state.lyrics;

	const inner = createRef();
	const panel = (
		<section className='page-lyrics'>
			<PanelHead icon={icons.lyrics}>{tl(trans.lyrics)}</PanelHead>
			<LyricsSnippetPlaceholder ref={inner} />
		</section>
	);

	page.structure.side!.appendChild(panel);

	if (saved) {
		if (saved.name == page.name && saved.sister == page.sister) {
			return finishLyrics(inner.current, saved.res);
		}
	}

	lazy(panel, async () => {
		try {
			log('requesting', 'lyrics');
			const res = await getLyrics(page.name, page.sister);

			finishLyrics(inner.current, res);

			page.state.lyrics = {
				name: page.name,
				sister: page.sister,
				res,
			};
		} catch (e) {
			log('failed', 'lyrics', 'error');
			console.error(e);

			finishLyrics(inner.current, undefined);

			page.state.lyrics = {
				name: page.name,
				sister: page.sister,
				res: undefined,
			};
		}
	});
}

function finishLyrics(panel: ReactElement, res: LrcLibResponse | undefined) {
	log('rendering', 'lyrics', 'info', { res });

	if (!res) {
		panel.replaceWith(
			<LyricsSnippetPlaceholder>
				<Icon name={icons.x} />
				{tl(trans.no_lyrics)}
			</LyricsSnippetPlaceholder>,
		);
		return;
	}

	if (res.plainLyrics == 'x') {
		panel.replaceWith(
			<LyricsSnippetPlaceholder>
				<Icon name={icons.track} />
				{tl(trans.lyrics_instrumental)}
			</LyricsSnippetPlaceholder>,
		);
		return;
	}

	panel.replaceWith(<LyricsSnippet lyrics={res.plainLyrics} id={res.id} />);
}
