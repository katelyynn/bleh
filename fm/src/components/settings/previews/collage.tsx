/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { useSettings } from '@/page.tsx';
import { createRef } from 'jsx-dom';

interface CollageGridPreviewProps {
	ref?: ReturnType<typeof createRef<CollageGridPreviewElement>>;
	row: number;
	col: number;
}

type CollageGridPreviewElement = HTMLDivElement & {
	row: number;
	col: number;
};

export function CollageGridPreview({ ref, row, col }: CollageGridPreviewProps) {
	let grid_title = useSettings.get('collage_title') as boolean;
	let grid_gap = useSettings.get('collage_grid_gap') as boolean;
	let style = useSettings.get('collage_style') as string;

	useSettings.on('collage_title', () => {
		grid_title = useSettings.get('collage_title') as boolean;
		update();
	});
	useSettings.on('collage_grid_gap', () => {
		grid_gap = useSettings.get('collage_grid_gap') as boolean;
		update();
	});
	useSettings.on('collage_style', () => {
		style = useSettings.get('collage_style') as string;
		update();
	});

	const elem = (
		<div className='collage-grid-preview' ref={ref} />
	) as CollageGridPreviewElement;

	function update() {
		if (style == 'stack') {
			col = 1;
		}

		elem.replaceChildren(
			<>
				{grid_title && (
					<div className='collage-grid-preview-title'>
						<div className='collage-grid-preview-title-stub' />
						<div className='collage-grid-preview-title-stub' />
						<div className='collage-grid-preview-title-stub' />
					</div>
				)}
				<div
					className={[
						'collage-grid-preview-inner',
						grid_gap && style != 'stack' && 'with-gap',
						style == 'stack' && 'with-stack',
					]}
				>
					{Array.from({ length: row }).map(() => (
						<>
							{Array.from({ length: col }).map(() => (
								<div className='collage-grid-preview-item' />
							))}
						</>
					))}
				</div>
			</>,
		);
		elem.style.setProperty('--row', String(row));
		elem.style.setProperty('--col', String(col));
	}

	update();

	Object.defineProperty(elem, 'row', {
		get() {
			return row;
		},
		set(v: number) {
			row = v;
			update();
		},
	});

	Object.defineProperty(elem, 'col', {
		get() {
			return col;
		},
		set(v: number) {
			col = v;
			update();
		},
	});

	return elem;
}
