/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { exclude } from '@/types/generic';
import { ReactNode } from 'jsx-dom';
import { Div, Span } from '../jsx/elements';
import { Icon, icons } from '../shared/icon';

interface BreadcrumbItem {
	href: string;
	children: ReactNode;
}

interface BreadcrumbProps {
	items?: BreadcrumbItem[];
	current: ReactNode;
}

export function Breadcrumb({ items = [], current }: BreadcrumbProps) {
	return (
		<Div className='breadcrumb-history'>
			{items.map((item) => (
				<>
					<a
						className='breadcrumb-item'
						href={item.href}
						{...exclude}
					>
						{item.children}
					</a>
					<Icon
						name={icons.chevronRight}
						className='breadcrumb-arrow'
					/>
				</>
			))}
			<Span className={['breadcrumb-item', 'current-item']}>
				{current}
			</Span>
		</Div>
	);
}
