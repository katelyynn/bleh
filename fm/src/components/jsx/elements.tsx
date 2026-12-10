import { exclude, WithChildren } from "@/types/generic";
import { RefObject } from "jsx-dom";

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
