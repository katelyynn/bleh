/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ClassNames, createRef, ReactElement, ReactNode } from 'jsx-dom';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { tl, trans } from '@/build/trans.ts';
import {
	hover_tooltip,
	menu_tooltip,
	Tooltip,
	TooltipConfig,
	TooltipInstance,
} from '@/components/shared/tooltips.tsx';
import { exclude, WithChildren } from '@/types/generic';
import { ScreenSize, hideScreenSizeClasses, showScreenSizeClasses, shrinkScreenSizeClasses } from '../responsive/responsive';
import { Span } from '../jsx/elements';

type ButtonProps =
	& {
		ref?: ReturnType<typeof createRef>;
		type?: 'button' | 'submit';
		chibi?: boolean;
		primary?: boolean;
		colourful?: boolean;
		accented?: boolean;
		disabled?: boolean;
		loading?: boolean;
		menu?: boolean;
		outline?: boolean;
		subtle?: boolean;
		href?: string;
		external?: boolean;
		onClick?: () => void;
		className?: string;
		children?: ReactNode;
		tooltip?: ReactNode;
		tooltipConfig?: TooltipConfig;
		opens?: ReactElement;
		notSelect?: boolean;
		onUpdate?: () => void;
		hideBelow?: ScreenSize,
		shrinkBelow?: ScreenSize,
		showAbove?: ScreenSize
	}
	& Omit<
		JSX.IntrinsicElements['button'],
		'type' | 'disabled' | 'onClick' | 'class' | 'children' | 'ref'
	>;

type ButtonElement = HTMLButtonElement & {
	disabled: boolean;
	loading: boolean;
	menu?: TooltipInstance<ReactElement, ReactElement>;
};

type ButtonLinkElement = HTMLAnchorElement & {
	disabled: boolean;
	loading: boolean;
	menu?: TooltipInstance<ReactElement, ReactElement>;
};

export function Button({
	ref,
	type = 'button',
	chibi = false,
	primary = false,
	colourful = false,
	accented = false,
	disabled = false,
	loading = false,
	menu,
	outline,
	subtle,
	href,
	external,
	onClick,
	className,
	children,
	tooltip,
	tooltipConfig,
	opens,
	notSelect,
	onUpdate,
	hideBelow,
	shrinkBelow,
	showAbove,
	...props
}: ButtonProps) {
	const classes: ClassNames = [
		'btn',
		'flex-button',
		chibi && 'chibi',
		primary && 'primary',
		colourful && 'colourful',
		outline && 'outline-btn',
		subtle && 'subtle',
		menu && 'dropdown-menu-clickable-item v2',
		(menu && accented) && 'accented-menu-item',
		(opens != null && !notSelect) && 'select-button',
		hideBelow && hideScreenSizeClasses[hideBelow],
		shrinkBelow && shrinkScreenSizeClasses[shrinkBelow],
		showAbove && showScreenSizeClasses[showAbove],
		className && className,
	];

	let elem: ButtonElement | ButtonLinkElement;

	let instance: TooltipInstance<ReactElement, ReactElement>;
	let tip: TooltipInstance<ReactElement, ReactElement>;

	if (!href) {
		elem = (
			<button
				type={type}
				class={classes}
				onClick={handleOnClick}
				ref={ref as ReturnType<typeof createRef<HTMLButtonElement>>}
				{...exclude}
				{...props}
			/>
		) as ButtonElement;
	} else {
		elem = (
			<a
				class={classes}
				href={href}
				target={external ? '_blank' : undefined}
				onClick={handleOnClick}
				ref={ref as ReturnType<typeof createRef<HTMLAnchorElement>>}
				{...exclude}
				{...props}
			/>
		) as ButtonLinkElement;
	}

	if (opens) {
		instance = menu_tooltip(
			elem,
			opens
		);
	}

	if (tooltip) {
		tip = hover_tooltip(
			elem,
			<Tooltip>{tooltip}</Tooltip>,
			{
				...tooltipConfig,
				menu: opens ? instance! : undefined
			}
		);

		tip.onHide = () => {
			if (instance?.is_mounted) return;

			elem.removeAttribute('aria-describedby');
			elem.removeAttribute('aria-expanded');
		};

		if (instance) {
			instance.onShow = () => {
				tip.hide();
			};

			instance.onHide = () => {
				elem.removeAttribute('aria-describedby');
				elem.removeAttribute('aria-expanded');
			};
		}
	}

	function handleOnClick() {
		if (!onClick || disabled || loading) return;

		onClick();
	}

	function update() {
		if (disabled) {
			elem.setAttribute('disabled', 'true');
		} else {
			elem.removeAttribute('disabled');
		}

		if (loading) {
			elem.replaceChildren(
				<>
					<Icon name={icons.spinner} />
					{tl(trans.loading)}
				</>,
			);
			elem.setAttribute('data-loading', 'true');
		} else {
			elem.replaceChildren(
				<>
					{children}
				</>,
			);
			elem.removeAttribute('data-loading');
			if (onUpdate) onUpdate();
		}
	}

	Object.defineProperty(elem, 'disabled', {
		get() {
			return disabled;
		},
		set(val: boolean) {
			disabled = val;
			update();
		},
	});

	Object.defineProperty(elem, 'loading', {
		get() {
			return loading;
		},
		set(val: boolean) {
			loading = val;
			update();
		},
	});

	Object.defineProperty(elem, 'menu', {
		get() {
			return instance;
		},
	});

	update();

	return elem;
}

export function ButtonInnerContent({
	className,
	children,
	hideBelow,
	shrinkBelow,
	showAbove,
	...props
}: WithChildren<'span'>) {
	return (
		<Span class={[
			'button-inner-content',
			hideBelow && hideScreenSizeClasses[hideBelow],
			shrinkBelow && shrinkScreenSizeClasses[shrinkBelow],
			showAbove && showScreenSizeClasses[showAbove],
			className
		]} {...props}>
			{children}
		</Span>
	)
}

interface ButtonComboProps {
	children: ReactNode;
}

export function ButtonCombo({
	children,
}: ButtonComboProps) {
	return (
		<div class='button-combo'>
			{children}
		</div>
	);
}

export function ButtonComboSeparator() {
	return <div class='button-combo-sep' />;
}

interface ButtonGroupProps {
	extra?: boolean;
	children?: ReactNode;
}

export function ButtonGroup({
	extra,
	children,
}: ButtonGroupProps) {
	return (
		<div class={['button-group', extra && 'extra']}>
			{children}
		</div>
	);
}
