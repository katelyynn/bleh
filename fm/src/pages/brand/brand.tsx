/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { useSeasons } from '@/page.tsx';
import { createRef } from 'jsx-dom';

interface BrandProps {
	className?: string;
}

export function Brand({ className }: BrandProps) {
	const inner = createRef();

	const elem = (
		<div className={['bleh-logo', className]}>
			<div className={['brand-inner']} ref={inner} />
		</div>
	);

	function update() {
		const season = useSeasons.get().current?.id || '';

		elem.setAttribute('data-season', season);
		inner.current.setAttribute('data-season', season);
	}

	update();
	useSeasons.on(update);

	return elem;
}
