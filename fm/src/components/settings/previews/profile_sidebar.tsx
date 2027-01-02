/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans.ts';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { useSettings } from '@/page.tsx';
import { createRef } from 'jsx-dom';

interface ProfileSidebarProps {
	ref?: ReturnType<typeof createRef<ProfileSidebarElement>>;
}

type ProfileSidebarElement = HTMLDivElement & {
	update: () => void;
};

export function ProfileSidebar({ ref }: ProfileSidebarProps) {
	const about = createRef();
	const progress = createRef();

	const elem = (
		<div className='profile-sidebar-preview' ref={ref}>
			<div className='about-me-preview'>
				<div className='about-me-preview-title'>{tl(trans.about)}</div>
				<div className='about-me-preview-body' ref={about} />
			</div>
			<div className='your-progress-preview' ref={progress}>
				<div className='about-me-preview-title'>{tl(trans.scrobbles)}</div>
				<div className='your-progress-label'>{tl(trans.this_year)}</div>
				<div className='your-progress-bar your-progress-bar-this-week' />
				<div className='your-progress-label'>{tl(trans.last_year)}</div>
				<div className='your-progress-bar' />
			</div>
		</div>
	) as ProfileSidebarElement;

	function update() {
		const md = useSettings.get('bio_markdown') as boolean;
		const show_progress = useSettings.get('show_your_progress') as boolean;

		if (md) {
			about.current.classList.add('with-md');
			about.current.replaceChildren(
				<>
					<div className='about-me-preview-image'>
						<Icon name={icons.image} />
					</div>
					<div className='about-me-preview-text' />
				</>,
			);
		} else {
			about.current.classList.remove('with-md');
			about.current.replaceChildren(
				<>
					<div className='about-me-preview-text text-big' />
					<div className='about-me-preview-text text-big' />
					<div className='about-me-preview-text text-big' />
				</>,
			);
		}

		progress.current.classList.toggle('hidden-on-profile', !show_progress);
	}

	update();

	elem.update = update;

	return elem;
}
