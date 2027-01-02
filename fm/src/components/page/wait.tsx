/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ReactNode } from 'jsx-dom';
import { Icon, icons } from '../shared/icon';

type WaitType = string | boolean | number | Element;

interface WaitProps {
	for: () => WaitType | undefined | null;
	children: () => ReactNode;
}

export function wait(
	value: () => WaitType | undefined | null,
): Promise<WaitType> {
	return new Promise((resolve) => {
		const check = () => {
			const result = value();

			if (result != undefined && result != null) {
				clearInterval(interval);
				resolve(result);
			}
		};

		const interval = setInterval(check, 50);

		check();
	});
}

export function Wait({ for: value, children }: WaitProps) {
	if (value() != undefined && value() != null) {
		return children();
	}

	const elem = <Icon name={icons.spinner} />;

	const check = () => {
		if (value() != undefined && value() != null) {
			/*console.error(
				'attempting to replace',
				elem,
				'with',
				children(),
				'value is',
				value(),
			);*/
			clearInterval(interval);
			elem.replaceWith(children() as Element);
		}
	};

	const interval = setInterval(check, 50);

	return elem;
}
