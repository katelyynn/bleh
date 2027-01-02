/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { page } from '@/build/page';
import { clamp_lit, clamp_sat, rgb_to_hsl } from '@/build/tools';
import { fac } from '@/main';
import { chart_reflow } from '../music/chart';

/**
 * Calculates a hue, sat, lit combo based on the image's average colour
 * @param source Source image
 * @param applyPage Sets '--hue-album'
 * @param elements An array of elements to apply to
 * @returns 0, 0, 0 on failure
 */
export async function colourFromImage(
	source: HTMLImageElement,
	applyPage = false,
	elements?: Element[],
) {
	if (!elements) elements = [];

	log('applying header colour', 'accent', 'info', {
		source,
		applyPage,
		elements,
	});
	apply(0, 0, 0.5, true);

	try {
		const image = new Image();
		image.width = 300;
		image.height = 300;
		image.crossOrigin = 'anonymous';

		await new Promise<void>((resolve, reject) => {
			image.onload = () => resolve();
			image.onerror = reject;
			image.src = source.src;
		});

		const colour = await fac.getColorAsync(image);

		const values = colour.value;
		const hsl = rgb_to_hsl(values[0], values[1], values[2]);

		const hue = hsl.h;
		const sat = clamp_sat((hsl.s / 100) * 3);
		const lit = clamp_lit(sat, hsl.l / 100 + 0.35, true);

		apply(hue, sat, lit);

		log(
			`sourced rgb of (${colour[0]}, ${colour[1]}, ${
				colour[2]
			}), hsl of (${hsl.h}, ${hsl.s}, ${hsl.l}) - using final value of (${hue}, ${sat}, ${lit})`,
			'accent',
		);

		return { hue, sat, lit };
	} catch (e) {
		log('error calculating colour', 'accent', 'error', {
			e,
			source,
			applyPage,
			elements,
		});
		return { hue: 0, sat: 0, lit: 0 };
	}

	function apply(hue: number, sat: number, lit: number, skip = false) {
		if (applyPage && !skip) {
			page.state.replaced_accent = true;

			document.body.style.setProperty('--hue-album', String(hue));
			document.body.style.setProperty('--sat-album', String(sat));
			document.body.style.setProperty('--lit-album', String(lit));

			chart_reflow();
		}

		if (elements.length > 0) {
			elements.forEach((elem) => {
				if (!(elem instanceof HTMLElement)) return;

				elem.style.setProperty('--hue-over', String(hue));
				elem.style.setProperty('--sat-over', String(sat));
				elem.style.setProperty('--lit-over', String(lit));
			});
		}
	}
}
