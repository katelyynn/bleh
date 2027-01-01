/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { root } from '@/build/page.ts';
import { tl, trans } from '@/build/trans.ts';
import { SocialLink } from '@/components/text/social_link.tsx';
import { social_link } from '@/types/markdown.ts';
import DOMPurify from 'dompurify';
import { ReactElement } from 'jsx-dom';
import { Div } from '../jsx/elements';
import { Icon, icons } from '../shared/icon';
import { SubText } from '../text/sub';

// retrieves social links if a user supplies them
export const social_links_extension = (links: social_link[]) => [
	{
		type: 'lang',
		regex: /\[links\]([\s\S]*?)\[\/links\]/g,
		replace: (_: string, content: string) => {
			const lines = content.trim().split(/\n+/);

			lines.forEach((line) => {
				line = line.trim();
				if (!line) return;
				console.info('line', line, line.trim());

				const markdown_regex = line.match(/^\[(.+?)\]\((.+?)\)$/);

				let url;
				let name;

				if (markdown_regex) {
					url = markdown_regex[2].trim();
					name = markdown_regex[1].trim();
				} else {
					url = line;
				}

				try {
					const link = new URL(url, `https://www.last.fm${root}`);
					const host = link.hostname;
					const protocol = link.protocol;
					const path = link.pathname;

					console.info('proto', protocol, link);

					if (protocol != 'http:' && protocol != 'https:') return;

					const final: social_link = {
						host,
						path,
						url: link.href,
					};

					if (name) {
						final.name = DOMPurify.sanitize(name, {
							ALLOWED_TAGS: [],
						});
					}

					links.push(final);
				} catch (e) {
					return;
				}
			});

			return '';
		},
	},
];

export const link_strings: Record<string, string> = {
	'open.spotify.com': 'Spotify',
	'spotify.com': 'Spotify',
	'youtube.com': 'YouTube',
	'x.com': 'Twitter (latterly X)',
	'twitter.com': 'Twitter',
	'github.com': 'GitHub',
	'discord.com': 'Discord',
	'discord.gg': 'Discord',
	'bandcamp.com': 'Bandcamp',
	'soundcloud.com': 'Soundcloud',
	'tiktok.com': 'TikTok',
	'www.tiktok.com': 'TikTok',
	'ko-fi.com': 'Ko-fi',
	'patreon.com': 'Patreon',
	'www.patreon.com': 'Patreon',
	'twitch.tv': 'Twitch',
	'www.twitch.tv': 'Twitch',
	'linktr.ee': 'Linktree',
	'carrd.co': 'Carrd',
	'music.apple.com': 'Apple Music',
	'music.youtube.com': 'YouTube Music',
	'facebook.com': 'Facebook',
	'www.discogs.com': 'Discogs',
	'discogs.com': 'Discogs',
	'tidal.com': 'Tidal',
	'listen.tidal.com': 'Tidal',
	'record.club': 'Record Club',
	'rateyourmusic.com': 'RYM',
	'albumoftheyear.org': 'AOTY',
	'www.albumoftheyear.org': 'AOTY',
	'mastodon.social': 'Mastodon',
	'bsky.app': 'Bluesky',
	'reddit.com': 'Reddit',
	'genius.com': 'Genius',
	'maps.google.com': 'Google Maps',
};

export const icons_not_supported = ['reddit.com'];

export function social_links(body: ReactElement, links: social_link[]) {
	if (links.length == 0) return;

	body.appendChild(
		<Div className='social-links-container'>
			<SubText smallHeader flex>
				<Icon name={icons.profile_links} />
				{tl(trans.links)}
			</SubText>
			<Div className='music-links social-links'>
				{links.map((link) => {
					return (
						<SocialLink href={link.url} side>
							{link.name}
						</SocialLink>
					);
				})}
			</Div>
			<Div className='social-link-disclaimer'>
				{tl(trans.social_link_disclaimer)}
			</Div>
		</Div>,
	);
}
