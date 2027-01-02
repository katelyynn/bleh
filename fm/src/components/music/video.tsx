/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page } from '@/build/page';
import { tl, trans } from '@/build/trans';
import { Span } from '../jsx/elements';
import { Icon, icons } from '../shared/icon';
import { PanelHead } from '../text/head';
import { PanelTop, ViewButtons } from '../text/see_more';
import { IconLabel } from '../text/text';

export function trackVideo() {
	const video_col = document.body.querySelector(
		'.track-overview-video-column.col-sidebar',
	) as HTMLElement;

	if (!video_col) {
		page.structure.side!.appendChild(
			<section className='track-video'>
				<PanelTop>
					<PanelHead icon={icons.video} top>
						{tl(trans.watch)}
					</PanelHead>
				</PanelTop>
				<div className='video-placeholder'>
					<Icon name={icons.video_broken} />
					{tl(trans.video_removed)}
				</div>
			</section>,
		);

		return;
	}

	const video = video_col.querySelector('.video-preview');

	video_col.classList.remove('col-sidebar');

	const replace = video_col.querySelector(
		'.video-preview-replace a',
	) as HTMLAnchorElement;

	if (replace) {
		replace.classList = 'blend-v2-btn left-icon';
		replace.replaceChildren(
			<IconLabel icon={icons.edit}>{tl(trans.edit)}</IconLabel>,
		);
	}

	const panel = (
		<section className='track-video'>
			<PanelTop>
				<PanelHead icon={icons.video} top>
					{tl(trans.watch)}
				</PanelHead>
				{replace && <ViewButtons>{replace}</ViewButtons>}
			</PanelTop>
			{video_col}
		</section>
	);

	page.structure.side!.insertBefore(
		panel,
		page.structure.side!.firstElementChild,
	);

	if (video) {
		const playlink = video.querySelector(
			'.video-preview-playlink a',
		) as HTMLAnchorElement;

		playlink.classList =
			'link-block-cover-link track-video-cover js-playlink';
		playlink.removeAttribute('title');

		playlink.replaceChildren(
			<Span className='track-video-play'>
				<Icon name={icons.play} />
			</Span>,
		);

		video.appendChild(playlink);
	}
}
