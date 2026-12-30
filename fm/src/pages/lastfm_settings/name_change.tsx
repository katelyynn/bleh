/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page } from '@/build/page.ts';
import { get_token } from '@/components/form/token.tsx';
import { icons } from '@/components/shared/icon.tsx';
import { PanelHead } from '@/components/text/head.tsx';

export function bleh_name_change() {
	const token = get_token(page.structure.row!);

	const head = page.structure.row!.querySelector('.content-top-header');
	if (!head) return;

	const para = page.structure.row!.querySelector('p');

	const form = page.structure.row!.querySelector('form');

	page.structure.row!.firstElementChild!.remove();

	page.structure.main!.replaceChildren(
		<section class='name-change'>
			<PanelHead icon={icons.username}>
				{head.textContent.trim()}
			</PanelHead>
			{para}
			{form}
		</section>,
	);
}
