/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { createRef, ReactNode } from 'jsx-dom';
import { SeeMore } from '@/components/text/see_more.tsx';
import { tl, trans } from '@/build/trans.ts';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { WithChildren } from '@/types/generic.tsx';
import { Button } from '../button/button';
import { Tooltip } from '../shared/tooltips';

export type InputType =
	| 'text'
	| 'number'
	| 'date'
	| 'password'
	| 'textarea'
	| 'colour'
	| 'url'
	| 'time';

interface InputProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	className?: string;
	value?: string | number;
	placeholder?: string | number;
	name?: string;
	min?: number;
	length?: number;
	disabled?: boolean;
	type?: InputType;
	onChange?: (val: string | number) => void;
	onSubmit?: (val: string | number) => void;
	saveManually?: boolean;
	saveIcon?: string;
	saveText?: ReactNode;
	readOnly?: boolean;
	required?: boolean;
	submit?: boolean;
	search?: boolean;
}

type InputElement = HTMLDivElement & {
	disabled: boolean;
	focus: () => void;
};

export function Input({
	ref,
	className,
	value = '',
	placeholder,
	name,
	min,
	length,
	disabled,
	type = 'text',
	onChange,
	onSubmit,
	saveManually = false,
	saveIcon,
	saveText,
	readOnly,
	required,
	submit,
	search
}: InputProps) {
	const input = createRef();
	const colour_block = createRef();

	const wrap = (
		<div
			class={[
				'content-form',
				'input-container',
				type == 'textarea' && 'textarea',
				className && className,
				saveManually && 'save-manually',
				search && 'is-search'
			]}
			data-type={type}
			ref={ref}
		>
			{type == 'colour' && (
				<span class='colour-block' ref={colour_block} />
			)}
			{type != 'textarea'
				? (
					<input
						class='modern-input'
						type={type}
						value={value}
						placeholder={placeholder}
						ref={input}
						min={min}
						max={length}
						name={name}
						readOnly={readOnly}
						onInput={() => {
							if (
								type == 'colour' &&
								!input.current.value.startsWith('#')
							) {
								input.current.value = `#${input.current.value}`;
							}

							value = input.current.value;
							update(true);
						}}
						onKeyDown={(e: KeyboardEvent) => {
							if (e.key == 'Enter') {
								if (onSubmit) onSubmit(input.current.value);
								return;
							}

							if (
								type == 'colour' &&
								!input.current.value.startsWith('#')
							) {
								input.current.value = `#${input.current.value}`;
							}

							value = input.current.value;
							update(true);
						}}
						required={required}
					/>
				)
				: (
					<textarea
						class='modern-input'
						value={value}
						ref={input}
						name={name}
						minLength={min}
						maxLength={length}
						readOnly={readOnly}
						onChange={() => {
							value = input.current.value;
							update(true);
						}}
						onKeyDown={(e: KeyboardEvent) => {
							if (e.key == 'Enter') {
								if (onSubmit) onSubmit(input.current.value);
								return;
							}

							value = input.current.value;
							update(true);
						}}
					/>
				)}
			{search && (
				<div class='input-actions'>
					<Button className='input-action' tooltip={<Tooltip>{tl(trans.clear)}</Tooltip>} onClick={() => {
						input.current.value = '';

						if (onSubmit) onSubmit(input.current.value);
					}}>
						<Icon name={icons.x} />
						{tl(trans.clear)}
					</Button>
					<Button className='input-action confirm-search' tooltip={<Tooltip>{tl(trans.search)}</Tooltip>} onClick={() => {
						if (onSubmit) onSubmit(input.current.value);
					}}>
						<Icon name={icons.search} />
						{tl(trans.search)}
					</Button>
				</div>
			)}
			{saveManually && (
				<SeeMore
					icon={saveIcon || icons.save}
					iconPlacement='left'
					onClick={() => {
						update(true);
						onSubmit?.(input.current.value);
					}}
					type={submit ? 'submit' : 'button'}
				>
					{saveText || tl(trans.save)}
				</SeeMore>
			)}
		</div>
	) as InputElement;

	function update(from_input = false) {
		if (disabled) {
			input.current.setAttribute('disabled', 'true');
		} else {
			input.current.removeAttribute('disabled');
		}

		if (type == 'colour') {
			colour_block.current.style.backgroundColor = value;
		}

		if (!from_input) {
			input.current.value = value;
		} else {
			if (onChange) onChange(input.current.value);
		}
	}

	Object.defineProperty(wrap, 'value', {
		get() {
			return value;
		},
		set(val: string | number) {
			value = val;
			update();
		},
	});

	Object.defineProperty(wrap, 'disabled', {
		get() {
			return disabled;
		},
		set(val: boolean) {
			disabled = val;
			update();
		},
	});

	update();

	wrap.focus = () => {
		input.current.focus();
	};

	return wrap;
}

export function InputGroup({
	children,
}: WithChildren) {
	return (
		<div class='input-group'>
			{children}
		</div>
	);
}
