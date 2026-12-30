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
		<Div class='breadcrumb-history'>
			{items.map((item) => (
				<>
					<a class='breadcrumb-item' href={item.href} {...exclude}>
						{item.children}
					</a>
					<Icon
						name={icons.chevronRight}
						className='breadcrumb-arrow'
					/>
				</>
			))}
			<Span class={['breadcrumb-item', 'current-item']}>{current}</Span>
		</Div>
	);
}
