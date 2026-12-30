/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log';
import { page, root } from '@/build/page';
import { download_with_progress, set_storage } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { dialog, dialog_rm } from '@/components/dialog/dialog';
import { chart_reflow } from '@/components/music/chart';
import { update_branding_type } from '@/components/page/navigation.tsx';
import { invoke_reload } from '@/config';
import { version } from '@/main';
import { useSettings } from '@/page.tsx';
import css from '@/styles/index.css' with { type: 'text' };
import cropper_css from 'cropperjs/dist/cropper.min.css' with { type: 'text' };
import { html } from 'lighterhtml';
import { DateTime } from 'luxon';
import { ff } from '../settings/sku';
import { keys } from '../settings/storage';
import { reset_update_status } from './update';

export function append_style() {
	document.documentElement.classList.add('florence-supports-loading');

	const split = window.location.pathname.replace(root, '').split('/');
	const length = split.length - 1;

	// style is neither fetched nor applied in these interfaces
	if (
		(split[0] == 'labs' && split[length] != 'labs') ||
		(split[0] == 'api' &&
			!split[length].includes('account') &&
			!split[length].includes('auth'))
	) {
		log('disabled loading for special interface', 'style');
		page.disabled = true;
		return;
	}

	document.documentElement.appendChild(<style>{cropper_css}</style>);

	if (useSettings.get('dev')) return;

	const style = <style id='bleh--cached-style'>{css}</style>;
	document.documentElement.appendChild(style);

	style.onload = () => {
		log('loaded', 'style');
		chart_reflow();
	};
}

function parse_version(v: string) {
	const parts = v.split('.').map(Number);

	// ensure [major, minor, patch]
	while (parts.length < 3) parts.push(0);
	return parts.slice(0, 3);
}

function compare_versions(a: string, b: string) {
	const [a_maj, a_min, a_patch] = parse_version(a);
	const [b_maj, b_min, b_patch] = parse_version(b);

	if (a_maj !== b_maj) return a_maj > b_maj ? 1 : -1;
	if (a_min !== b_min) return a_min > b_min ? 1 : -1;
	if (a_patch !== b_patch) return a_patch > b_patch ? 1 : -1;

	return 0;
}

export function update_comparison(current: string, latest: string) {
	return compare_versions(latest, current) === 1;
}

// TODO: refactor
export function update_check(force = false, btn, func) {
	if (!force) {
		const last_checked =
			localStorage.getItem('bleh_update_checked') || null;
		const next_check =
			localStorage.getItem('bleh_update_next_check') || null;
		const current_time = new Date();

		if (last_checked && next_check && new Date(next_check) > current_time) {
			log('update check skipped', 'update', 'info', {
				next_in: next_check,
				current_time: current_time,
			});
			if (func) func();

			return;
		}
	}

	if (btn) btn.setAttribute('disabled', '');

	const url = `https://bleh.yuzu.pet/info?${Date.now()}`;

	// TODO: the rest here is pretty much fine
	download_with_progress(url, 'blob')
		.then(async (blob) => {
			const text = await blob.response.text();

			if (btn) btn.removeAttribute('disabled');

			try {
				const data = JSON.parse(text);
				console.log(data);

				const update_required = update_comparison(
					version.build,
					data.build,
				);

				// if the user hasnt logged in for ages
				if (update_required) {
					const last_checked = localStorage.getItem(
						keys.update_checked_date,
					);

					if (last_checked) {
						const date = DateTime.fromISO(last_checked);

						if (
							date.isValid &&
							DateTime.now() >= date.plus({ months: 1 })
						) {
							prompt_for_update();
						}
					}
				}

				set_storage(keys.update_required, update_required.toString());
				set_storage(keys.update_to_version, data.build);
				set_storage(keys.update_checked_date, DateTime.now().toISO());

				const next = DateTime.now().plus({ hours: 2 });

				set_storage(keys.update_next_check_date, next.toISO());
				log('update check finished', 'update', 'info', {
					next_in: next,
					current_time: DateTime.now(),
				});

				update_branding_type();

				if (func) func(true);
			} catch (e) {
				log('error parsing', 'update', 'error', { error: e });
				if (func) func(false, e);
			}
		})
		.catch((e) => {
			log('error downloading', 'update', 'error', { error: e });

			if (btn) btn.removeAttribute('disabled');

			if (func) func(false, e);
		});
}

// TODO: update dialog, design uncertain
export function prompt_for_update() {
	// prompt the user
	dialog({
		id: 'bleh_update',
		title: tl(trans.update_to_version).replace(
			'{v}',
			localStorage.getItem('bleh_update_to') || 'unknown',
		),
		body: html.node`
            <div class="forms">
                <div class="form">
                    <div class="form-group proceed">
                        <button class="btn primary icon" data-type="update" onclick=${() =>
							start_update()}>${tl(trans.update_now)}</button>
                    </div>
                </div>
                <div class="form">
                    <div class="form-group deny">
                        <button class="btn icon" data-type="ignore" onclick=${() =>
							ignore_update()}>${tl(trans.ignore_for_now)}</button>
                    </div>
                </div>
            </div>
        `,
		dismiss: false,
		type: 'update',
		replace_if_possible: true,
	});
}

function ignore_update() {
	dialog_rm({
		id: 'bleh_update',
	});
}

// TODO: update dialog, design uncertain
export function start_update() {
	open(`https://bleh.yuzu.pet/download?${Math.random()}`);

	dialog({
		id: 'bleh_update',
		title: tl(trans.update_to_version).replace(
			'{v}',
			localStorage.getItem('bleh_update_to') || 'unknown',
		),
		body: html.node`
            <div class="forms">
                <div class="form">
                    <div class="form-group proceed">
                        <button class="btn primary icon" data-type="finish" onclick=${() =>
							finish_update()}>${tl(trans.finish)}</button>
                    </div>
                </div>
            </div>
        `,
		dismiss: false,
		type: 'update',
		replace_if_possible: true,
	});
}

function finish_update() {
	dialog({
		id: 'bleh_wait',
		title: tl(trans.update_to_version).replace(
			'{v}',
			localStorage.getItem('bleh_update_to') || 'unknown',
		),
		body: html.node`

        `,
		type: 'wait',
		dismiss: false,
		replace_if_possible: true,
	});

	// reset update status
	reset_update_status();

	invoke_reload();
}

export function remove_lastfm_styles() {
	if (ff('halo')) {
		if (!document.head) return;

		const seenNames = new Set<string>();

		const styles = document.head.querySelectorAll(
			'link[rel="stylesheet"]',
		) as NodeListOf<HTMLLinkElement>;
		styles.forEach((style) => {
			const name = style.getAttribute('data-stylesheet-name');
			if (!name) return; // assume its not last.fm-provided

			const href = style.href;

			if (!seenNames.has(href)) {
				seenNames.add(href);
				return;
			}

			log('removed duplicate style entry', 'style', 'log', {
				name,
				href,
				style,
			});
			style.remove();
		});

		return;
	}

	if (!ff('hutao')) return;

	if (!document.head) return;

	const styles = document.head.querySelectorAll('link[rel="stylesheet"]');
	styles.forEach((style) => {
		const name = style.getAttribute('data-stylesheet-name');
		if (!name) return; // assume its not last.fm-provided

		log('removed style entry', 'style', 'log', { name, style });
		style.remove();
	});
}
