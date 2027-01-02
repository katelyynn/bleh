/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { root } from '@/build/page';
import { sponsor_list } from '@/build/sponsor';
import { lang, lang_info, tl, trans } from '@/build/trans';
import { sponsor } from '@/components/sponsor';
import { version } from '@/main';
import { useSettings } from '@/page.tsx';
import { ReactNode } from 'jsx-dom';
import { Icon, icons } from '../shared/icon';
import { colourful } from '../shared/theme';

export function bleh_footer() {
	const footer = document.body.querySelector('footer.footer');
	if (!footer) return;

	let kate = 'katelyn';
	let sponsoring = 0;

	if (sponsor_list.version) {
		if (sponsor_list.related.special.length > 0) {
			kate = sponsor_list.related.special[0];
		}

		sponsoring = Object.keys(sponsor_list.users).length - 2;
	}

	const bleh_website = 'https://bleh.yuzu.pet';
	const contributors = 'https://bleh.yuzu.pet/contributors';
	const source = 'https://yuzu.pet/~bleh';
	const issue = 'https://bleh.yuzu.pet/issues';

	footer.appendChild(
		<>
			<div className='footer-bleh'>
				<a
					className={['bleh-logo-footer', 'b']}
					href={bleh_website}
					target='_blank'
				>
					{version.brand}
				</a>
				<span className='footer-version'>{version.build}</span>
				<div className={['new-badge', 'sku', 'spacing']}>
					{version.sku}
					{useSettings.get('dev') && (
						<span className='bleh-icon-container'>
							<Icon name={icons.dev} />
						</span>
					)}
				</div>
				<FooterDot />
				<div className='footer-credit'>
					<p className='footer-credit-text'>
						{tl(
							trans.made_with_love,
							{
								u: (
									<a
										className='b'
										href={`${root}user/${kate}`}
									>
										{kate}
									</a>
								),
								c: (
									<a className='b' href={contributors}>
										{tl(trans.made_with_love.contributors)}
									</a>
								),
								h: (
									<span
										className={[
											'bleh-icon',
											'heart',
											'sponsor-related',
											'colourful',
										]}
										onClick={() => sponsor()}
									>
										{tl(trans.love_lower)}
									</span>
								),
							},
							false,
						)}
					</p>
				</div>
				<FooterDot />
				<div className='footer-web'>
					<FooterLink type='source' href={source}>
						{tl(trans.view_source)}
					</FooterLink>
					<FooterDot />
					<FooterLink type='issue' href={issue}>
						{tl(trans.report_issue)}
					</FooterLink>
				</div>
			</div>
			{lang != 'en' && lang in lang_info && (
				<div className='footer-bleh-top'>
					<div className='footer-credit'>
						<p>
							{tl(
								trans.translations,
								{
									l: lang_info[lang].name,
									u: (
										<span className='b'>
											{lang_info[lang].by.map(
												(user, i) => (
													<>
														<a
															href={`${root}user/${user}`}
														>
															{user}
														</a>
														{i <
															lang_info[lang].by
																.length -
																1 && ', '}
													</>
												),
											)}
										</span>
									),
								},
								false,
							)}
						</p>
					</div>
				</div>
			)}
		</>,
	);

	colourful(footer);
}

interface FooterLinkProps {
	href: string;
	type: string;
	children: ReactNode;
}

function FooterLink({ href, type, children }: FooterLinkProps) {
	return (
		<a
			className={['music-link', 'footer-link', 'icon']}
			data-type={type}
			href={href}
			target='_blank'
		>
			{children}
			<Icon name={icons.external} />
		</a>
	);
}

function FooterDot() {
	return <div className='footer-dot' />;
}
