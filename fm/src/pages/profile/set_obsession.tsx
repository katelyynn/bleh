/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page } from '@/build/page';

export function set_obsession() {
	page.structure.main!.appendChild(
		<section className='set-obsession'>
			{page.structure.main!.children}
		</section>,
	);

	const search = page.structure.main!.querySelector('.search-submit');
	if (search) {
		search.classList.add('btn', 'chibi', 'icon-mask');
		search.setAttribute('data-type', 'search');
	}

	const reset = page.structure.main!.querySelector('.search-reset');
	if (reset) {
		reset.classList.add('btn', 'chibi', 'icon-mask');
		reset.setAttribute('data-type', 'x');
	}
}
