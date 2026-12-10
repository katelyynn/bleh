/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans';
import { Icon, icons } from './icon';
import { Div } from '../jsx/elements';

export function BetaIndicator() {
	return (
		<label class={['new-badge', 'beta']}>
			{tl(trans.beta)}
		</label>
	);
}

export function NewIndicator() {
	return (
		<label class={['new-badge', 'new', 'colourful']}>
			{tl(trans.new)}
		</label>
	);
}

export function beta_indicator() {
	return <label class='new-badge beta'>{tl(trans.beta)}</label>;
}

export function new_indicator() {
	return <label class='new-badge new colourful'>{tl(trans.new)}</label>;
}

export function click_indicator(action = tl(trans.click_for_more_options)) {
	return (
		<Div class='click-action'>
			<Icon name={icons.mouse} identifier='click-action-icon' />
			{action}
		</Div>
	);
}
