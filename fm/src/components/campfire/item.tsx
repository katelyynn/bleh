/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { CSSProperties } from 'jsx-dom';

interface CampfireItemProps {
	art: string;
	name: string;
	onClick: () => void;
	index: number;
}

export function CampfireItem({ art, name, onClick, index }: CampfireItemProps) {
	return (
		<div
			className='campfire-item'
			style={{ '--index': index } as CSSProperties}
			onClick={onClick}
		>
			<div className='campfire-item-cover'>
				<div className='campfire-item-cover-backing'>
					<img src={art} alt={name} />
				</div>
				<div
					className='campfire-item-cover-reflection'
					style={{ backgroundImage: `url(${art})` }}
				/>
			</div>
		</div>
	);
}
