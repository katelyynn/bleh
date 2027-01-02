/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { onIdle } from '@/components/page/idle';

export async function processBackground(url: string): Promise<string> {
	return new Promise((resolve, reject) => {
		onIdle(async () => {
			try {
				const res = await GM.xmlHttpRequest({
					method: 'GET',
					url,
					responseType: 'blob',
				});

				//console.error(res, res.response);
				const blob = URL.createObjectURL(res.response);

				const img = (
					<img src={blob} crossOrigin='anonymous' />
				) as HTMLImageElement;

				await img.decode();

				const canvas = document.createElement('canvas');
				const ctx = canvas.getContext('2d');

				const scale = 1300;

				canvas.width = scale;
				canvas.height = scale;

				ctx.imageSmoothingEnabled = true;
				ctx.imageSmoothingQuality = 'high';
				ctx.filter = 'url(#solarium) blur(6px) contrast(130%)';
				ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

				url = canvas.toDataURL();

				resolve(url);
			} catch {
				reject('');
			}
		});
	});
}
