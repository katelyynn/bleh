/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { setting_value } from '@/build/config';
import { tl, trans } from '@/build/trans';
import { SelectOption } from '@/components/select/select.tsx';
import { Hole, html, render } from 'lighterhtml';
import tippy from 'tippy.js';
import { RadioOption } from './provider/menu/radio';

export function update_inbuilt_select(id: string, value: string) {
	document.body.setAttribute(`data-bleh--inbuilt-${id}`, value);
}

export interface select_option {
	value?: string;
	text: string | Hole | number;
	action?: () => void;
	type?: string;
}

interface select {
	values: select_option[];
	initial?: setting_value;
	name?: string;
	func?: (selected: string) => void;
	blend?: boolean;
	title_func?: (value: select_option) => void;
	hide?: boolean;
	in_settings?: boolean;
}

interface select_element extends HTMLElement {
	value?: string;
}

/**
 *
 * @deprecated
 */
export function select({
	values,
	initial = '',
	name = '',
	func,
	blend = false,
	title_func,
	hide = false,
	in_settings = false,
}: select): select_element {
	let select: HTMLSelectElement;
	let button: HTMLButtonElement;

	if (!values || values.length == 0) {
		return html.node`
        <div class="alert alert-error no-margin">
            ${tl(trans.value_failed_to_load).replace('{v}', 'Select')}
            <br />Invalid values passed or length of zero
        </div>
    `;
	}

	if (initial == '') {
		initial = values.find((v) => 'value' in v)?.value ?? initial;
	}

	const container = html.node`
        <div class="select-wrap custom-selector">
            <select ref=${(el: HTMLSelectElement) =>
				(select = el)} name=${name}>
                ${values.map((value) => {
					if (value.value == null) return html.node``;

					return html.node`
                        <option value=${value.value} selected=${
							value.value == initial
						}>${value.text}</option>
                    `;
				})}
            </select>
            <button class="btn select-button ${
				blend ? 'link-select blend-v2-btn' : ''
			} ${
				in_settings ? 'select-in-settings' : ''
			}" data-hide=${hide} type="button" ref=${(el: HTMLButtonElement) =>
				(button = el)} />
        </div>
    `;

	const menu = tippy(button, {
		theme: 'select-menu',
		content: html.node``,
		placement: 'bottom',
		interactive: true,
		interactiveBorder: 10,
		trigger: 'click',
		appendTo: document.body,

		onShow(instance) {
			if (values.length > 15) {
				setTimeout(() => {
					instance.popper
						.querySelector('[aria-checked="true"]')
						.scrollIntoView({
							behavior: 'instant',
							block: 'center',
							container: 'nearest',
						});
				}, 1);
			}
		},
	});

	set_select(initial, false);

	Object.defineProperty(container, 'value', {
		get() {
			return select.value;
		},
		set(val: string) {
			set_select(val);
		},
	});

	container.open = () => {
		menu.show();
	};

	return container;

	function set_select(selected, bubble = true) {
		console.info('button values', values, selected);

		render(
			button,
			html`${structuredClone(values[0]?.text) || tl(trans.unavailable)}`,
		);

		values.some((value) => {
			if (value.value == selected) {
				if (!title_func) {
					render(button, html`${value.text}`);
				} else {
					render(button, title_func(value));
				}

				return true;
			}
		});

		select.value = selected;

		if (name != '') {
			document.body.setAttribute(
				`data-bleh--inbuilt-id_${name}`,
				selected,
			);
		}

		if (func && bubble) {
			func(selected);
		}

		menu.hide();

		setTimeout(() => {
			menu.setContent(html.node`
                ${values.map((value) => {
					if (value.value == null) {
						if (value.action) {
							return html.node`
                                <button class="btn dropdown-menu-clickable-item icon-mask" data-type=${value.type} onclick=${() => {
									menu.hide();
									value.action!();
								}}>
                                    ${value.text}
                                </button>
                            `;
						}

						if (value.text == 'sep') {
							return html.node`
                                <div class="sep" />
                            `;
						}

						return html.node`
                            <div class="select-header">
                                ${value.text}
                            </div>
                        `;
					}

					return html.node`
                        <button class="btn dropdown-menu-clickable-item select-item" aria-checked=${
							selected == value.value
						} onclick=${() => set_select(value.value)}>
                            ${value.text}
                        </button>
                    `;
				})}
            `);
		}, 300);
	}
}

export function prepareForRadio(element: HTMLSelectElement) {
	const values: Record<string, RadioOption> = {};

	element.querySelectorAll('option').forEach((option: HTMLOptionElement) => {
		values[option.value] = {
			name: option.textContent,
		};
	});

	return values;
}

export function select_prepare(element: HTMLSelectElement) {
	const values: SelectOption[] = [];

	element.querySelectorAll('option').forEach((option: HTMLOptionElement) => {
		values.push({
			value: option.value,
			text: option.textContent,
		});
	});

	return values;
}

export function select_prepare_list(list, icon = null) {
	return list.map((item) => {
		if (typeof item === 'string') return { value: item, text: item, icon };

		return item;
	});
}

export function select_prepare_convert_from_setting(list) {
	return Object.entries(list).map(([key, val]) => ({
		value: key,
		text: val.name,
	}));
}
