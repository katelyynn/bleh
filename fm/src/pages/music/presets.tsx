/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { copy } from '@/build/tools.ts';
import { tl, trans } from '@/build/trans.ts';
import { icons } from '@/components/shared/icon.tsx';
import { PanelHead } from '@/components/text/head.tsx';
import tippy from 'tippy.js';

export function SymbolPresets() {
	const presets = [`“`, `”`, `—`, `‘`, `’`, `-`];
	const standards = [
		tl(trans.wiki_standard_tracks),
		tl(trans.wiki_standard_artists),
		tl(trans.wiki_standard_quotations),
	];

	return (
		<section className='wiki-presets-panel'>
			<PanelHead icon={icons.wiki}>{tl(trans.symbol_presets)}</PanelHead>
			<div className='presets'>
				{presets.map((preset) => (
					<SymbolPreset preset={preset} />
				))}
			</div>
			<ul className='wiki-standards generic-list'>
				{standards.map((standard) => (
					<li>{standard}</li>
				))}
			</ul>
		</section>
	);
}

interface SymbolPresetProps {
	preset: string;
}

function SymbolPreset({ preset }: SymbolPresetProps) {
	const elem = (
		<div className='preset' onClick={() => copy(preset)}>
			{preset}
		</div>
	);

	tippy(elem, {
		content: tl(trans.click_to_copy),
		delay: [500, 0],
	});

	return elem;
}
