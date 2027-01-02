/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ReactElement, ReactNode } from 'jsx-dom';
import { Span } from '../jsx/elements';

interface TextFlipProps {
	items: ReactNode[];
	interval?: number;
}

export function TextFlip({ items, interval = 2000 }: TextFlipProps) {
	let index = 0;
	const references: ReactElement[] = [];

	const wrapper = (
		<Span className='text-flipper'>
			{items.map((item) => {
				const elem = <span className='text-flipper-inner'>{item}</span>;

				references.push(elem);

				return elem;
			})}
		</Span>
	);

	function flip() {
		references.forEach((item, i) => {
			item.setAttribute('data-visible', String(i == index));
		});
	}

	flip();

	const interv = setInterval(() => {
		if (!document.hasFocus()) return;

		if (!wrapper.isConnected) {
			clearInterval(interv);
			return;
		}

		index++;

		if (index > items.length - 1) {
			index = 0;
		}

		flip();
	}, interval);

	return wrapper;
}
