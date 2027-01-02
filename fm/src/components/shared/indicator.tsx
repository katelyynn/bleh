/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans';
import { Div } from '../jsx/elements';
import { Icon, icons } from './icon';

export function BetaIndicator() {
	return <label className={['new-badge', 'beta']}>{tl(trans.beta)}</label>;
}

export function NewIndicator() {
	return (
		<label className={['new-badge', 'new', 'colourful']}>
			{tl(trans.new)}
		</label>
	);
}

export function beta_indicator() {
	return <label className='new-badge beta'>{tl(trans.beta)}</label>;
}

export function new_indicator() {
	return <label className='new-badge new colourful'>{tl(trans.new)}</label>;
}

export function click_indicator(action = tl(trans.click_for_more_options)) {
	return (
		<Div className='click-action'>
			<Icon name={icons.mouse} identifier='click-action-icon' />
			{action}
		</Div>
	);
}
