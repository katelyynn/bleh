import { exclude } from "@/types/generic";

export function Div({ ...props }: JSX.IntrinsicElements['div']) {
	return (
		<div {...props} {...exclude} />
	)
}

export function Span({ ...props }: JSX.IntrinsicElements['span']) {
	return (
		<span {...props} {...exclude} />
	)
}
