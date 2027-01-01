/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log.ts';
import { tl, trans } from '@/build/trans.ts';
import { dialog_rm, modal } from '@/components/dialog/dialog.tsx';
import { SettingCheckbox } from '@/components/settings/provider/checkbox.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { useSettings } from '@/page.tsx';
import { createRef } from 'jsx-dom';
import { Div, Span } from '../jsx/elements';

export function external_url_prompt(url: string, dangerous = false) {
	log(
		`prompted warning for url ${url}, dangerous is ${dangerous}`,
		'markdown',
	);

	const link = new URL(url);
	const scheme = link.protocol;
	const hostname = link.hostname;
	const path = link.pathname + link.search + link.hash;

	const trust_site = createRef();

	modal({
		id: 'external_url',
		title: !dangerous
			? tl(trans.leaving_site.name)
			: tl(trans.leaving_site_dangerous.name),
		body: (
			<>
				<p>{tl(trans.leaving_site.body)}</p>
				<Div
					className={['external-warn-input']}
					data-dangerous={String(dangerous)}
				>
					<Span className='scheme'>
						{scheme}
						{'//'}
					</Span>
					<Span className='hostname'>{hostname || path}</Span>
					{path != '/' && hostname ? (
						<Span className='path'>{path}</Span>
					) : (
						''
					)}
				</Div>
				{hostname != '' && (
					<SettingCheckbox
						name={tl(trans.leaving_site_checkbox, {
							v: hostname,
						})}
						standalone
						ref={trust_site}
					/>
				)}
			</>
		),
		actions: [
			{
				primary: true,
				onClick: () => {
					if (trust_site.current.value) {
						useSettings.append('trusted_sites', hostname);
						log(`added ${hostname} to trusted sites`, 'markdown');
					}

					open(url, '_blank');
					dialog_rm({ id: 'external_url' });
				},
				children: (
					<>
						{!dangerous ? tl(trans.visit) : tl(trans.open)}
						<Icon name={icons.external} />
					</>
				),
			},
		],
	});
}
