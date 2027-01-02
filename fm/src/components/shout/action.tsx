/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { root } from '@/build/page.ts';
import { tl, trans } from '@/build/trans.ts';
import { Button } from '@/components/button/button.tsx';
import { MenuContents, MenuSeparator } from '@/components/menu/menu.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import {
	menu_tooltip,
	TooltipInstance,
} from '@/components/shared/tooltips.tsx';
import { useSettings } from '@/page';
import { ReactElement, ReactNode } from 'jsx-dom';
import { Div } from '../jsx/elements';

interface ShoutActionProps {
	name: string;
	wrap: Element;
	interact?: boolean;
	children: ReactNode;
}

export function ShoutAction({
	name,
	wrap,
	interact = true,
	children,
}: ShoutActionProps) {
	let menu: TooltipInstance<ReactElement, ReactElement>;

	const elem = (
		<Div
			className='shout-avatar-action-opener'
			onMouseEnter={() => {
				wrap.classList.add('hovering-avatar');
			}}
			onMouseLeave={() => {
				if (menu?.is_mounted) return;

				wrap.classList.remove('hovering-avatar');
			}}
		>
			{children}
			<Button chibi className='shout-avatar-action'>
				<Icon name={icons.more} />
				{tl(trans.more)}
			</Button>
		</Div>
	);

	if (interact) {
		menu = menu_tooltip(
			elem,
			<MenuContents>
				<Button menu href={`${root}user/${name}`}>
					<Icon name={icons.profile} />
					{tl(trans.profile)}
				</Button>
				<MenuSeparator />
				<Button menu href={`${root}user/${name}/listening-report`}>
					<Icon name={icons.listening_report} />
					{tl(trans.reports)}
				</Button>
				<Button menu href={`${root}user/${name}/library`}>
					<Icon name={icons.library} />
					{tl(trans.library)}
				</Button>
				<Button menu href={`${root}user/${name}/friends`}>
					<Icon name={icons.friends} />
					{tl(trans.friends)}
				</Button>
				<Button menu href={`${root}user/${name}/shoutbox`}>
					<Icon name={icons.shoutbox} />
					{tl(trans.shouts)}
				</Button>
				<Button menu href={`${root}user/${name}/obsessions`}>
					<Icon name={icons.obsessions} />
					{tl(trans.obsessions)}
				</Button>
			</MenuContents>,
			{
				onShow: () => {
					wrap.classList.add('hovering-avatar');
				},
				onHide: () => {
					if (wrap.matches(':hover')) return;

					wrap.classList.remove('hovering-avatar');
				},
			},
		);
	}

	function update() {
		const theme = useSettings.get('theme') as string;

		elem.setAttribute('data-theme', theme);
	}

	update();

	return elem;
}
