/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page } from '@/build/page';
import { Icon, icons } from '@/components/shared/icon.tsx';

export function see_more() {
	if (!page.structure.container) return;

	const links = page.structure.container.querySelectorAll(
		':is(.more-link, .more-link-with-action, .more-link-fullwidth-right, .more-link-fullwidth-right-flush-top, .more-link-fullwidth, .show-more, .music-more-link, .pagination-next, .pagination-previous) > a:not([data-see-more]), :is(.shout-more-replies-before, .shout-more-replies-after):not([data-see-more])',
	);
	links.forEach((link: HTMLAnchorElement) => {
		convertToSeeMore(link);
	});

	const parents = page.structure.container.querySelectorAll(
		'.more-link-with-action',
	);
	parents.forEach((parent: Element) => {
		if (
			parent.nextElementSibling &&
			parent.nextElementSibling.classList.contains(
				'more-link-with-action',
			)
		) {
			parent.remove();
			return;
		}

		parent.classList = 'see-more-row';
	});

	const pagination = page.structure.container.querySelectorAll(
		'.pagination-page:not([data-pagination])',
	);
	pagination.forEach((page: Element) => {
		page.setAttribute('data-pagination', 'true');

		const current = page.hasAttribute('aria-current');

		const link = page.querySelector('a, span');
		link.classList.add('btn', 'pagination-page-link');

		if (current) link.setAttribute('aria-checked', 'true');
	});
}

export function convertToSeeMore(link: HTMLAnchorElement) {
	link.setAttribute('data-see-more', 'true');

	const parent = link.parentElement!;
	const classes = String(parent.classList);

	link.classList.add('see-more');

	if (classes == 'pagination-previous') {
		link.classList.add('pagination-previous-link');
		link.insertBefore(<Icon name={icons.chevronLeft} />, link.firstChild);
	} else if (link.classList.contains('inline-add-icon')) {
		link.classList.add('left-icon');
		link.insertBefore(<Icon name={icons.plus} />, link.firstChild);
	} else if (link.classList.contains('shout-more-replies-before')) {
		link.classList.add('left-icon');
		link.insertBefore(<Icon name={icons.arrow_up} />, link.firstChild);
	} else if (link.classList.contains('shout-more-replies-after')) {
		link.classList.add('left-icon');
		link.insertBefore(<Icon name={icons.arrow_down} />, link.firstChild);
	} else {
		link.appendChild(<Icon name={icons.chevronRight} />);
	}
}
