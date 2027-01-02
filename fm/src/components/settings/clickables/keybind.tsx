/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { page } from '@/build/page.ts';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { createRef, ReactNode } from 'jsx-dom';
import tippy from 'tippy.js';

interface KeybindProps {
	ref?: ReturnType<typeof createRef<HTMLElement>>;
	text?: boolean;
	value: string;
	interact?: boolean;
	onChange?: (value: string) => void;
}

// only used on non-apple
const keymap: Record<string, string> = {
	'⌘': 'Ctrl',
	'⇧': 'Shift',
	'⌥': 'Alt',
	'⌃': 'Ctrl',
	'⏎': 'Enter',
	'⎋': 'Esc',
	'⌫': 'Backspace',
};

const iconmap: Record<string, string> = {
	'⌘': icons.command,
	'⇧': icons.arrow_up,
	'⌥': icons.option,
	'⌫': icons.backspace,
	'⌃': icons.arrow_up,
	'⏎': icons.submit,
};

export function Keybind({
	ref,
	text,
	value,
	interact = false,
	onChange,
}: KeybindProps) {
	const darwin = ['darwin', 'ios'].includes(page.platform);

	let entering = false;

	const input = createRef();

	function update() {
		if (entering) {
			tip.disable();
			wrap.replaceChildren(
				<>
					<span className='key-bind-text'>...</span>
					<input
						className='key-bind-input'
						value={value}
						ref={input}
						onBlur={() => {
							entering = false;
							update();
						}}
						onKeyDown={(e: KeyboardEvent) => {
							entering = false;

							// https://developer.mozilla.org/en-US/docs/Web/API/UI_Events/Keyboard_event_key_values
							// this covers space (obviously) and disallows system characters
							if (e.key == ' ' || e.key.length > 2) {
								update();

								return;
							}

							value = e.key;
							if (onChange) onChange(value);
							update();
						}}
					/>
				</>,
			);

			input.current.focus();
			wrap.setAttribute('data-entering', 'true');
		} else {
			if (keymap[value]) {
				tip.enable();
			} else {
				tip.disable();
			}

			wrap.replaceChildren(
				<span className='key-bind-text'>{label(value)}</span>,
			);
			wrap.removeAttribute('data-entering');

			tip.setContent(tooltip(value));
		}
	}

	const wrap = (
		<kbd
			className={[
				'key-bind',
				interact && 'key-bind-interactable',
				text && 'in-text',
			]}
			ref={ref}
			onClick={() => {
				if (!interact || entering) return;

				entering = true;
				update();
			}}
		>
			<span className='key-bind-text'>{label(value)}</span>
		</kbd>
	);

	const tip = tippy(wrap, {
		content: tooltip(value),
		delay: [1200, 0],
	});

	update();

	Object.defineProperty(wrap, 'key', {
		get() {
			return value;
		},
		set(val: string) {
			value = val;
			if (onChange) onChange(value);
			update();
		},
	});

	function label(value: string) {
		if (iconmap[value]) {
			return <Icon name={iconmap[value]} identifier='key-bind' />;
		}

		return value;
	}

	function tooltip(value: string) {
		if (keymap[value]) return keymap[value];

		return value.toUpperCase();
	}

	return wrap;
}

interface KeybindListProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	text?: boolean;
	children: ReactNode;
}

export function KeybindList({ ref, text, children }: KeybindListProps) {
	return (
		<div className={['key-bind-list', text && 'in-text']} ref={ref}>
			{children}
		</div>
	);
}
