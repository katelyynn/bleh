/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans.ts';
import { Button } from '@/components/button/button.tsx';
import { dialog, dialog_rm, modal } from '@/components/dialog/dialog.tsx';
import { queue_popup } from '@/components/dialog/popup.tsx';
import { FormInner, GenericLabel } from '@/components/form/form.tsx';
import { Input } from '@/components/input/input.tsx';
import { proxy_image } from '@/components/markdown/proxy.tsx';
import { input } from '@/components/settings/input.ts';
import { Icon, icons, SaveIcon } from '@/components/shared/icon.tsx';
import { hover_tooltip, Tooltip } from '@/components/shared/tooltips.tsx';
import { useSettings } from '@/page.tsx';
import { markdown_options } from '@/types/markdown.ts';
import { createRef, ReactNode } from 'jsx-dom';
import { html } from 'lighterhtml';
import { CardTip } from '../text/tip';

interface MarkdownFieldProps {
	ref?: ReturnType<typeof createRef<MarkdownFieldElement>>;
	elem: HTMLTextAreaElement;
	focus?: boolean;
	onChange?: (v: string) => void;
	shoutbox?: boolean;
	options?: markdown_options;
}

type MarkdownFieldElement = HTMLDivElement & {
	editor: HTMLTextAreaElement;
	range: [start: number, end: number];
	value: string;
};

export function MarkdownField({
	ref,
	elem,
	focus,
	onChange,
	shoutbox,
	options = {},
}: MarkdownFieldProps) {
	elem.classList.add('modern-input');
	let val = elem.value;

	const use_md = shoutbox
		? useSettings.get('shout_markdown')
		: useSettings.get('bio_markdown');

	options = {
		allow_headers: false,
		starting_header: 3,
		allow_links: true,
		line_breaks: true,
		allow_banners: false,
		in_dialog: false,
		allow_icons: true,
		allow_hue: false,
		allow_fonts: false,
		allow_socials: false,
		allow_lists: false,
		allow_alignment: false,
		...options,
	};

	const action_list: Action[][] = [
		[
			{
				type: 'header',
				name: tl(trans.header),
				start: '# ',
				end: '',
				hide: !options.allow_headers,
			},
			{
				type: 'bold',
				name: tl(trans.bold),
				start: '**',
			},
			{
				type: 'italic',
				name: tl(trans.italic),
				start: '*',
			},
			{
				type: 'strike',
				name: tl(trans.strikethrough),
				start: '~~',
			},
			{
				type: 'underline',
				name: tl(trans.underline),
				start: '__',
			},
		],
		[
			{
				type: 'link',
				name: tl(trans.link),
				func: () => {
					return new Promise((resolve) => {
						let link;
						let alt;

						dialog({
							id: 'link',
							title: tl(trans.create_link),
							body: html.node`
                                <div class="new-scrobble-form">
                                    <p class="generic-label">${tl(
										trans.link,
									)}</p>
                                    ${(link = input({
										type: 'text',
										placeholder: tl(trans.example, {
											v: 'https://katelyn.moe',
										}),
										func: () => {
											submit_link();
										},
										focus: true,
									}))}
                                    <p class="generic-label">${tl(
										trans.text,
									)}</p>
                                    ${(alt = input({
										type: 'text',
										func: () => {
											submit_link();
										},
									}))}
                                </div>
                                <div class="modal-footer">
                                <button class="see-more cancel left-icon" onclick=${() => {
									dialog_rm({ id: 'link' });
									resolve(null);
								}}>
                                    ${tl(trans.cancel)}
                                </button>
                                <div class="fill" />
                                <button class="btn primary continue" onclick=${() => {
									submit_link();
								}}>
                                    ${tl(trans.finish)}
                                </button>
                                </div>
                            `,
						});

						function submit_link() {
							const alt_text = alt.value;
							const link_text = link.value;

							if (!link_text) return;

							dialog_rm({ id: 'link' });

							let output;

							if (alt_text != link_text && alt_text) {
								output = `[${alt_text}](${link_text})`;
							} else {
								output = link_text;
							}

							resolve(output);
						}
					});
				},
				hide: !options.allow_links,
			},
			{
				type: 'mention',
				name: tl(trans.mention_user),
				start: '@',
				end: '',
				hide: true,
			},
			{
				type: 'quote',
				name: tl(trans.quote),
				start: '> ',
				end: '',
				hide: true,
			},
			{
				type: 'code',
				name: tl(trans.code_block),
				start: '`',
				end: '`',
			},
			{
				type: 'image',
				name: tl(trans.image),
				func: () => {
					return new Promise((resolve) => {
						const preview = createRef();
						const link = createRef();
						const alt = createRef();

						modal({
							id: 'link',
							title: tl(trans.attach_image),
							body: (
								<>
									<div
										className='markdown-image-preview'
										ref={preview}
									/>
									<FormInner span>
										<GenericLabel>
											{tl(trans.link)}
										</GenericLabel>
										<Input
											placeholder={
												tl(trans.example, {
													v: 'https://link.to/an_image_here',
												}) as string
											}
											onChange={(v) => {
												preview.current.style.setProperty(
													'background-image',
													`url(${proxy_image(
														v as string,
													)})`,
												);
											}}
											onSubmit={submit_link}
											ref={link}
										/>
										<GenericLabel>
											{tl(trans.text)}
										</GenericLabel>
										<Input
											onSubmit={submit_link}
											ref={alt}
										/>
									</FormInner>
								</>
							),
							close: 'cancel',
							actions: [
								{
									primary: true,
									onClick: submit_link,
									children: (
										<>
											<Icon name={icons.image} />
											{tl(trans.attach_image)}
										</>
									),
								},
							],
							onClose: () => {
								resolve(null);
							},
						});

						link.current.focus();

						function submit_link() {
							const alt_text = alt.current.value;
							const link_text = link.current.value;

							if (!link_text) return;
							dialog_rm({ id: 'link' });

							let output;

							if (alt_text != link_text && alt_text) {
								output = `![${alt_text}](${link_text})`;
							} else {
								output = `![](${link_text})`;
							}

							resolve(output);
						}
					});
				},
				hide: !options.allow_links,
			},
			{
				icon: icons.profile_links,
				name: tl(trans.links),
				start: '[links]',
				end: '[/links]',
				hide: !options.allow_socials,
			},
			{
				icon: icons.statuscafe,
				name: 'status.cafe',
				func: () => {
					return new Promise((resolve) => {
						const user = createRef();

						modal({
							id: 'statuscafe',
							title: 'status.cafe',
							body: (
								<>
									<FormInner span>
										<GenericLabel>
											{tl(trans.username.name)}
										</GenericLabel>
										<Input
											onSubmit={submit_link}
											ref={user}
										/>
									</FormInner>
									<CardTip minWidth>
										{tl(trans.status_cafe.body)}
									</CardTip>
								</>
							),
							close: 'cancel',
							actions: [
								{
									primary: true,
									onClick: submit_link,
									children: (
										<>
											<SaveIcon />
											{tl(trans.save)}
										</>
									),
								},
							],
							onClose: () => {
								resolve(null);
							},
						});

						user.current.focus();

						function submit_link() {
							const username = user.current.value;

							if (!username) return;
							dialog_rm({ id: 'statuscafe' });

							resolve(`[status=${username}]`);
						}
					});
				},
				hide: !options.allow_socials,
			},
		],
		[
			{
				type: 'ul',
				name: tl(trans.list),
				start: '- ',
				end: '',
				hide: !options.allow_lists,
			},
			{
				type: 'ol',
				name: tl(trans.numbered_list),
				start: '1. ',
				end: '',
				hide: !options.allow_lists,
			},
		],
		[
			{
				type: 'align_left',
				name: tl(trans.left_align),
				start: '[left]',
				end: '[/left]',
				hide: !options.allow_alignment,
			},
			{
				type: 'align_center',
				name: tl(trans.center_align),
				start: '[center]',
				end: '[/center]',
				hide: !options.allow_alignment,
			},
			{
				type: 'align_right',
				name: tl(trans.right_align),
				start: '[right]',
				end: '[/right]',
				hide: !options.allow_alignment,
			},
		],
	];

	const overlay = createRef();

	const action_lookup: Record<string, Action> = {};

	const wrap = (
		<div className={['markdown-field', shoutbox && 'mini']} ref={ref}>
			{use_md && (
				<div className='markdown-actions'>
					{action_list.map((group, index) => {
						const group_elem = (
							<div className='group'>
								{group.map((item) => {
									const button = (
										<MarkdownAction
											type={item.type}
											icon={item.icon}
											name={item.name}
											hide={item.hide}
											onClick={() => {
												const sel_start =
													elem.selectionStart;
												const sel_end =
													elem.selectionEnd;
												const new_val = elem.value;

												if (item.func) {
													item.func().then(
														(
															replacement: string,
														) => {
															if (!replacement) {
																return;
															}

															elem.value =
																new_val.slice(
																	0,
																	sel_start,
																) +
																replacement +
																new_val.slice(
																	sel_end,
																);
															val = elem.value;
															elem.focus();
															elem.setSelectionRange(
																sel_start,
																sel_start +
																	replacement.length,
															);

															update();
															if (onChange) {
																onChange(
																	elem.value,
																);
															}
														},
													);

													return;
												}

												item.end ??= item.start;

												if (
													item.start != null &&
													item.end != null
												) {
													const selected =
														new_val.slice(
															sel_start,
															sel_end,
														);
													let replacement: string;

													if (
														selected.startsWith(
															item.start,
														) &&
														selected.endsWith(
															item.end,
														)
													) {
														const replace_end =
															-1 *
															item.end.length;

														if (replace_end != 0) {
															replacement =
																selected.slice(
																	item.start
																		.length,
																	replace_end,
																);
														} else {
															replacement =
																selected.slice(
																	item.start
																		.length,
																);
														}
													} else {
														replacement = `${item.start}${selected}${item.end}`;
													}

													elem.value =
														new_val.slice(
															0,
															sel_start,
														) +
														replacement +
														new_val.slice(sel_end);
													val = elem.value;

													elem.focus();
													elem.setSelectionRange(
														sel_start,
														sel_start +
															replacement.length,
													);

													update();
													if (onChange) {
														onChange(elem.value);
													}
												}
											}}
										/>
									) as MarkdownActionElement;

									action_lookup[item.type] = {
										...item,
										elem: button,
									};

									return button;
								})}
							</div>
						);

						if (group_elem.childElementCount == 0) return;

						return (
							<>
								{group_elem}
								{index < action_list.length - 1 && (
									<div className='group-sep' />
								)}
							</>
						);
					})}
				</div>
			)}
			<div className='markdown-field-text'>
				<div className='markdown-field-overlay' ref={overlay} />
				<div className={['content-form', 'input-container', 'textarea']}>
					{elem}
				</div>
			</div>
		</div>
	) as MarkdownFieldElement;

	Object.defineProperty(wrap, 'editor', {
		get() {
			return elem;
		},
	});

	Object.defineProperty(wrap, 'value', {
		get() {
			return elem.value;
		},
		set(v: string) {
			elem.value = v;
			val = v;
			update();
		},
	});

	elem.addEventListener('scroll', () => {
		overlay.current.scrollTop = elem.scrollTop;
	});

	elem.addEventListener('input', () => {
		update();
		if (onChange) onChange(elem.value);
	});

	elem.addEventListener('select', () => {
		select();
	});

	elem.addEventListener('blur', () => {
		select();
	});

	elem.addEventListener('mouseup', () => {
		select();
	});

	elem.addEventListener('paste', () => {
		update();
		if (onChange) onChange(elem.value);
	});

	setTimeout(() => {
		if (focus) elem.focus();
	}, 0);

	function update() {
		select();
		// the extra string fixes an ending line break
		let val = (elem.value + '\u00a0')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;');

		//console.error(val);
		//console.error(elem.value);

		if (use_md) {
			val = val.replace(
				/\[(left|center|right|links)\]/gi,
				(text: string) => {
					if (!options.allow_alignment) return text;

					return `<span class="md-tag-wrap">${text}</span>`;
				},
			);
			val = val.replace(
				/\[\/(left|center|right|links)\]/gi,
				(text: string) => {
					if (!options.allow_alignment) return text;

					return `<span class="md-tag-wrap">${text}</span>`;
				},
			);

			val = val.replace(
				/\[([a-z]+)=([^\]]+)\]/gi,
				(match: string, tag: string, val: string) => {
					if (
						![
							'status',
							'name',
							'font',
							'accent',
							'banner',
						].includes(tag)
					)
						return match;

					if (!options.allow_hue && tag == 'accent') return match;

					if (!options.allow_alignment) return match;

					if (tag == 'accent') {
						const split = val.split(',');
						if (
							split.length == 3 &&
							parseFloat(split[0]) >= 0 &&
							parseFloat(split[1]) >= 0 &&
							parseFloat(split[2]) >= 0
						) {
							return `<span class="md-tag">[${tag}=<span class="md-val md-accent colourful" style="--hue-over: ${parseFloat(
								split[0],
							)}; --sat-over: ${parseFloat(
								split[1],
							)}; --lit-over: ${parseFloat(
								split[2],
							)}">${val}</span>]</span>`;
						} else {
							return match;
						}
					}

					return `<span class="md-tag">[${tag}=<span class="md-val">${val}</span>]</span>`;
				},
			);

			val = val.replace(
				/!\[([^\]]*)\]\(([^)]+)\)/gi,
				(match: string, label: string, url: string) => {
					if (!options.allow_links) return match;

					return `<span class="md-link">![<span class="md-label">${label}</span>](<span class="md-url">${url}</span>)</span>`;
				},
			);

			val = val.replace(
				/\[([^\]]+)\]\(([^)]+)\)/gi,
				(match: string, label: string, url: string) => {
					if (!options.allow_links) return match;

					return `<span class="md-link">[<span class="md-label">${label}</span>](<span class="md-url">${url}</span>)</span>`;
				},
			);
		}

		console.info(val);

		overlay.current.innerHTML = val;
	}

	function select() {
		const sel_start = elem.selectionStart;
		const sel_end = elem.selectionEnd;
		const selected = val.slice(sel_start, sel_end);

		let is_bold_selected = false;

		Object.values(action_lookup).forEach((item) => {
			if (item.start == null && item.end == null) return;
			if (!item.elem) return;

			item.end ??= item.start;

			let is_selected =
				selected.startsWith(item.start!) &&
				selected.endsWith(item.end!) &&
				selected.length >= item.start!.length + item.end!.length;

			if (item.type == 'bold') is_bold_selected = is_selected;
			if (item.type == 'italic' && is_bold_selected) is_selected = false;

			item.elem!.active = is_selected;
		});
	}

	if (shoutbox) {
		const interval = setInterval(() => {
			if (!wrap.isConnected) {
				clearInterval(interval);
				return;
			}

			if (val == elem.value) return;

			val = elem.value;
			update();
		}, 50);
	}

	update();

	setTimeout(() => {
		queue_popup('markdown', wrap);
	}, 0);

	return wrap;
}

interface Action {
	type?: string;
	icon?: string;
	name: ReactNode;
	start?: string;
	end?: string;
	hide?: boolean;
	func?: () => Promise<string | null>;
	elem?: MarkdownActionElement;
}

interface MarkdownActionProps {
	type?: string;
	icon?: string;
	name: ReactNode;
	onClick: () => void;
	hide?: boolean;
}

type MarkdownActionElement = HTMLButtonElement & {
	active: boolean;
};

function MarkdownAction({
	type,
	icon,
	name,
	onClick,
	hide,
}: MarkdownActionProps) {
	if (hide) return;

	let active = false;

	const button = (
		<Button chibi className='markdown-action' onClick={onClick}>
			{type ? (
				<Icon name={icons[type]} />
			) : icon ? (
				<Icon name={icon} />
			) : (
				''
			)}
			{name}
		</Button>
	) as MarkdownActionElement;

	Object.defineProperty(button, 'active', {
		get() {
			return active;
		},
		set(v: boolean) {
			active = v;
			update();
		},
	});

	update();

	function update() {
		button.setAttribute('aria-checked', String(active));
	}

	hover_tooltip(button, <Tooltip>{name}</Tooltip>);

	return button;
}
