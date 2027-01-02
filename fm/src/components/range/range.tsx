/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { avoidPasswords } from '@/types/generic';
import { createRef } from 'jsx-dom';

interface RangeProps {
	ref?: ReturnType<typeof createRef<HTMLDivElement>>;
	id?: string;
	className?: string;
	value?: number;
	suffix?: string;
	min?: number;
	max?: number;
	step?: number;
	onInput?: (val: number) => void;
	onChange?: (val: number) => void;
	menu?: boolean;
}

type RangeElement = HTMLDivElement & {
	value: number;
};

export function Range({
	ref,
	id,
	className,
	value = 0,
	suffix,
	min = 0,
	max = 1,
	step = 0.1,
	onInput,
	onChange,
	menu,
}: RangeProps) {
	const range = createRef();

	const track = createRef();

	const marker = createRef();

	const working_max = max - min;

	const wrap = (
		<div
			className={['range', className && className, menu && 'menu-range']}
			ref={ref}
		>
			<div
				className={['track', 'colourful', menu && 'menu-track']}
				data-id={id}
				ref={track}
			>
				<div className='fill' />
				<div className='nub' />
			</div>
			<p className='value-marker' ref={marker} />
			<input
				type='range'
				min={min}
				max={max}
				step={step}
				ref={range}
				onInput={() => {
					set(range.current.value, true);
				}}
				onChange={() => {
					set(range.current.value, false);
				}}
				{...avoidPasswords}
			/>
		</div>
	) as RangeElement;

	Object.defineProperty(wrap, 'value', {
		get() {
			return value;
		},
		set(val: number) {
			set(val);
		},
	});

	function update() {
		range.current.value = value;
		marker.current.replaceChildren(
			<>
				{value}
				{suffix && <span className='suffix'>{suffix}</span>}
			</>,
		);

		track.current.style.setProperty(
			'--percent',
			`${((value - min) / working_max) * 100}%`,
		);
	}

	let last = 0;
	let timeout: number | undefined;

	function set(val: number, input?: boolean) {
		val = Number(val); // precaution for some reason

		value = val;
		update();

		if (input) {
			const now = performance.now();
			const remaining = 100 - (now - last);

			if (remaining <= 0) {
				clearTimeout(timeout);
				last = now;

				onInput?.(val);
			} else {
				clearTimeout(timeout);
				timeout = setTimeout(() => {
					last = performance.now();
					if (onInput) onInput(val);
				}, remaining);
			}

			if (now - last >= 500) {
				last = now;
				onInput?.(val);
			}
		} else {
			onChange?.(val);
		}
	}

	update();

	return wrap;
}
