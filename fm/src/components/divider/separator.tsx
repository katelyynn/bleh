import { exclude, WithChildren } from '@/types/generic';
import {
	hideScreenSizeClasses,
	showScreenSizeClasses,
	shrinkScreenSizeClasses,
} from '../responsive/responsive';

export function Separator({
	hideBelow,
	shrinkBelow,
	showAbove,
	className,
}: WithChildren) {
	return (
		<div
			class={[
				'sep',
				className,
				hideBelow && hideScreenSizeClasses[hideBelow],
				shrinkBelow && shrinkScreenSizeClasses[shrinkBelow],
				showAbove && showScreenSizeClasses[showAbove],
			]}
			{...exclude}
		/>
	);
}
