import { exclude } from "@/types/generic";

type SectionProps = {
	class?: string;
	bleh?: boolean;
} & Omit<JSX.IntrinsicElements['section'], 'class' | 'className'>;

export function Section({
	class: className,
	bleh,
	...props
}: SectionProps) {
	return (
		<section class={[
			bleh && 'bleh--panel',
			className
		]} {...props} {...exclude} />
	)
}
