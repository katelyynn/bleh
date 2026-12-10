/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { CSSProperties } from 'jsx-dom';
import { exclude, WithChildren } from '@/types/generic.tsx';
import { useSettings } from '@/page.tsx';
import { Div } from '../jsx/elements';

export function GraphBlocks({
	children,
}: WithChildren) {
	const elem = (
		<Div class='graph-blocks'>
			{children}
		</Div>
	);

	function update() {
		elem.setAttribute('data-theme', useSettings.get('theme') as string);
	}

	update();
	useSettings.on('theme', update);

	return elem;
}

interface GraphBlockProps {
	index: number;
	level?: number;
}

export type GraphBlockElement = HTMLAnchorElement & {
	level: number;
};

export function GraphBlock({
	index,
	level = -1,
}: GraphBlockProps) {
	const elem = (
		<a
			class={['graph-block']}
			style={{ '--delay': `${index * 0.04}s` } as CSSProperties}
			{...exclude}
		/>
	) as GraphBlockElement;

	function update() {
		elem.classList = 'graph-block';

		if (level == -1) {
			elem.classList.add('empty');
		} else {
			elem.classList.add(`level-${level}`);
		}

		elem.setAttribute('data-theme', useSettings.get('theme') as string);
	}

	Object.defineProperty(elem, 'level', {
		get() {
			return level;
		},
		set(v: number) {
			level = v;
			update();
		},
	});

	update();
	useSettings.on('theme', update);

	return elem;
}
