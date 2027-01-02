/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { auth, page } from '@/build/page.ts';
import { tl, trans } from '@/build/trans.ts';
import { dialog_rm, modal } from '@/components/dialog/dialog.tsx';
import { Input } from '@/components/input/input.tsx';
import { Carousel, CarouselItem } from '@/components/select/carousel.tsx';
import { SettingLabel } from '@/components/settings/provider/main.tsx';
import { icons, SaveIcon } from '@/components/shared/icon.tsx';
import { NewIndicator } from '@/components/shared/indicator.tsx';
import { CardTip } from '@/components/text/tip.tsx';
import { createRef, ReactNode } from 'jsx-dom';

interface ProfileNameProps {
	disabled?: boolean;
	ref?: ReturnType<typeof createRef<ProfileNameElement>>;
	markdown: string;
	onChange: (v: string) => void;
}

interface Name {
	name: string;
	font: string;
	style: string;
}

type ProfileNameElement = HTMLDivElement & {
	markdown: string;
	value: Name;
};

export function ProfileName({
	disabled,
	ref,
	markdown,
	onChange,
}: ProfileNameProps) {
	const name_regex = /\[name=([^\]]+)\]/;
	const font_regex = /\[font=([^\]]+)\]/;

	let value: Name = { name: '', font: '', style: '' };

	const preview = createRef();
	const input = createRef();

	const elem = (
		<div className='setting' data-type='text' ref={ref} disabled={disabled}>
			<SettingLabel
				name={tl(trans.display_name.name)}
				body={tl(trans.display_name.body)}
				icon={icons.username}
				sponsorOnly
			/>
			<div className={['info', 'v', 'setting-inner']}>
				<Input
					value={value.name}
					ref={input}
					onChange={() => {
						set({ name: input.current.value as string });
					}}
				/>
				<CardTip>
					<span>
						{tl(trans.styled_with_font, {
							f: (
								<>
									{' '}
									<span
										className='font-name-preview-mini'
										ref={preview}
									/>
								</>
							),
						})}
					</span>
					<a className='card-tip-link' onClick={present}>
						{tl(trans.change_font)}
					</a>
				</CardTip>
			</div>
		</div>
	) as ProfileNameElement;

	function present() {
		if (disabled) return;

		const name = value.name;
		let font = value.font;
		let style = value.style;
		const current_preview = createRef();

		modal({
			id: 'profile_name',
			title: tl(trans.profile_font.name),
			body: (
				<>
					<div className='font-name-preview'>
						<span ref={current_preview} />
					</div>
					<div className='font-name-options'>
						<NameStyles
							value={font}
							values={convert_name_fonts(page.state.fonts)}
							onChange={(v: string) => {
								font = v;
								update_preview();
							}}
						/>
						<NameStyles
							value={style}
							values={convert_name_styles()}
							onChange={(v: string) => {
								style = v;
								update_preview();
							}}
						/>
					</div>
				</>
			),
			close: 'cancel',
			actions: [
				{
					primary: true,
					onClick: () => {
						set({
							name,
							font,
							style,
						});
						dialog_rm({ id: 'profile_name' });
					},
					children: (
						<>
							<SaveIcon />
							{tl(trans.save)}
						</>
					),
				},
			],
		});

		function update_preview() {
			current_preview.current.textContent = name || auth.name;
			current_preview.current.setAttribute('data-font', font);
			current_preview.current.setAttribute('data-font-style', style);
		}

		update_preview();
	}

	function font_name(v: string) {
		return !font_empty(v) ? page.state.fonts[v] : tl(trans.none);
	}

	function font_empty(v: string) {
		return v == '' || v == 'none';
	}

	function update(v: Name) {
		value = v;

		input.current.value = value.name;

		preview.current.textContent = font_name(value.font);
		preview.current.setAttribute('data-font', value.font);
	}

	function set(v: Partial<Name>) {
		value = {
			...value,
			...v,
		};

		const name_match = markdown.match(name_regex);
		const font_match = markdown.match(font_regex);

		const new_name = `[name=${value.name}]`;
		const new_font = `[font=${value.font},${value.style}]`;

		if (value.name != '') {
			if (name_match) {
				markdown = markdown.replace(name_regex, new_name);
			} else {
				const trimmed = markdown.trimEnd();

				if (trimmed.length == 0) {
					markdown = new_name;
				} else {
					markdown = trimmed + '\n\n' + new_name;
				}
			}
		} else {
			if (name_match) {
				markdown = markdown.replace(name_regex, '');
			}
		}

		if (
			font_empty(value.font) &&
			(value.style == '' || value.style == 'solid')
		) {
			if (font_match) {
				markdown = markdown.replace(font_regex, '');
			}
		} else if (value.font != '' && value.style != '') {
			if (font_match) {
				markdown = markdown.replace(font_regex, new_font);
			} else {
				const trimmed = markdown.trimEnd();

				if (trimmed.length == 0) {
					markdown = new_font;
				} else {
					markdown = trimmed + '\n' + new_font;
				}
			}
		}

		onChange(markdown);

		update(value);
	}

	Object.defineProperty(elem, 'markdown', {
		set(v: string) {
			markdown = v;

			const name_match = markdown.match(name_regex);
			const font_match = markdown.match(font_regex);

			const fonts = (font_match?.[1] || '').split(',');

			update({
				name: name_match?.[1] || '',
				font: fonts[0] || '',
				style: fonts[1] || '',
			});
		},
	});

	Object.defineProperty(elem, 'value', {
		get() {
			return value;
		},
		set(v: Name) {
			set(v);
		},
	});

	const name_match = markdown.match(name_regex);
	const font_match = markdown.match(font_regex);

	const fonts = (font_match?.[1] || '').split(',');

	update({
		name: name_match?.[1] || '',
		font: fonts[0] || '',
		style: fonts[1] || '',
	});

	return elem;
}

export function convert_name_fonts(values: Record<string, string>) {
	const vals: CarouselItem[] = [];
	Object.entries(values).forEach(([font, family]) => {
		vals.push({
			value: font,
			display: () => (
				<NameStyle value={font} type='font'>
					{family || tl(trans.none)}
				</NameStyle>
			),
		});
	});

	return vals;
}

export function convert_name_styles() {
	const new_styles = ['grad', 'post'];

	return ['solid', 'pop', 'out', 'glow', 'grad', 'post'].map((item) => ({
		value: item,
		display: () => (
			<div className='name-style-container'>
				<NameStyle value={item} type='style'>
					{tl(trans.font_style[item])}
				</NameStyle>
				{new_styles.includes(item) && <NewIndicator />}
			</div>
		),
	})) as CarouselItem[];
}

interface NameStylesProps {
	value: string;
	values: CarouselItem[];
	onChange?: (v: string) => void;
}

export function NameStyles({ value, values, onChange }: NameStylesProps) {
	return (
		<Carousel
			className='name-style-block'
			value={value}
			values={values}
			onChange={onChange}
		/>
	);
}

interface NameStyleProps {
	value: string;
	type: 'font' | 'style';
	children: ReactNode;
}

function NameStyle({ value, type, children }: NameStyleProps) {
	const elem = <div className='name-style'>{children}</div>;

	if (type == 'font') {
		elem.setAttribute('data-font', value);
	} else {
		elem.setAttribute('data-font-style', value);
	}

	return elem;
}
