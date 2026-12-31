/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { auth, page, root } from '@/build/page';
import { copy, sanitise } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { Button } from '../button/button';
import { Div } from '../jsx/elements';
import { Section } from '../jsx/page';
import { LoadingData } from '../loading/loading';
import { MenuContents, MenuSeparator } from '../menu/menu';
import { redirect } from '../music/music';
import { avatar } from '../shared/avatar';
import { Icon, icons } from '../shared/icon';
import { SeeMore } from '../text/see_more';
import { SubText } from '../text/sub';

export function taste_artist(artist: string) {
	return `<a class="taste-artist" href="${root}music/${redirect()}${sanitise(
		artist,
	)}">${artist}</a>`;
}

interface TasteArtistProps {
	artist: string;
}

export function TasteArtist({ artist }: TasteArtistProps) {
	return (
		<a
			class='taste-artist'
			href={`${root}music/${redirect()}${sanitise(artist)}`}
		>
			{artist}
		</a>
	);
}

export type ProfileTaste =
	'super' | 'very_high' | 'high' | 'medium' | 'low' | 'very_low' | '';

interface ProfileTasteProps {
	tier: ProfileTaste;
	formal: string;
	percentage: string;
	artists: string[];
	valentine?: boolean;
}

export function ProfileTaste({
	tier,
	formal,
	percentage,
	artists,
	valentine,
}: ProfileTasteProps) {
	if (tier == '') {
		return (
			<LoadingData type='failed'>
				{tl(trans.missing_component)}
			</LoadingData>
		);
	}

	const taste_menu = (
		<MenuContents>
			<Button
				menu
				href={`${root}user/${auth.name}/library/music/${redirect()}${sanitise(
					artists[0],
				)}`}
			>
				<Icon name={icons.user} />
				{artists[0]}
				<SubText>({tl(trans.you)})</SubText>
			</Button>
			<Button
				menu
				href={`${root}user/${page.name}/library/music/${redirect()}${sanitise(
					artists[0],
				)}`}
			>
				<Icon name={icons.users} />
				{artists[0]}
				<SubText>({tl(trans.other)})</SubText>
			</Button>
			{artists[1] && (
				<>
					<Button
						menu
						href={`${root}user/${auth.name}/library/music/${redirect()}${sanitise(
							artists[1],
						)}`}
					>
						<Icon name={icons.user} />
						{artists[1]}
						<SubText>({tl(trans.you)})</SubText>
					</Button>
					<Button
						menu
						href={`${root}user/${page.name}/library/music/${redirect()}${sanitise(
							artists[1],
						)}`}
					>
						<Icon name={icons.users} />
						{artists[1]}
						<SubText>({tl(trans.other)})</SubText>
					</Button>
				</>
			)}
			{artists[2] && (
				<>
					<Button
						menu
						href={`${root}user/${auth.name}/library/music/${redirect()}${sanitise(
							artists[2],
						)}`}
					>
						<Icon name={icons.user} />
						{artists[2]}
						<SubText>({tl(trans.you)})</SubText>
					</Button>
					<Button
						menu
						href={`${root}user/${page.name}/library/music/${redirect()}${sanitise(
							artists[2],
						)}`}
					>
						<Icon name={icons.users} />
						{artists[2]}
						<SubText>({tl(trans.other)})</SubText>
					</Button>
				</>
			)}
			<MenuSeparator />
			<Button
				menu
				onClick={() => {
					copy(
						tl(trans.generic_lastfm_compatibility_message, {
							u: page.name,
							r: formal,
							a: artists.join(tl(trans.comma) as string),
						}),
					);
				}}
			>
				<Icon name={icons.copy} />
				{tl(trans.copy)}
			</Button>
		</MenuContents>
	);

	const taste_wrap = (
		<Section class={['profile-taste', 'colourful']} data-taste={tier}>
			<Div class='profile-taste-texture'>
				<Icon />
				<Icon />
				<Icon />
			</Div>
			<Div class='profile-taste-top'>
				<Div class={['profile-taste-top-badges']}>
					<Div class='profile-taste-top-icon'>
						<Icon />
						{!['super', 'very_low'].includes(tier) && (
							<Icon className='profile-taste-top-icon-back' />
						)}
					</Div>
					<Div class='profile-taste-top-badge-percent'>
						{percentage.slice(0, -1)}
						<span class='percent-marker'>%</span>
					</Div>
					<Div class='profile-taste-top-badge-formal'>{formal}</Div>
				</Div>
				<div class={['profile-taste-top-bar']}>
					<Div
						class={['profile-taste-top-bar-fill']}
						style={{ width: percentage }}
					/>
				</div>
			</Div>
			<Div class='profile-taste-middle'>
				{valentine && (
					<>
						<Div class='profile-taste-valentine-top'>
							<Div class={['profile-taste-avatar', 'avatar']}>
								<img
									src={avatar(auth.avatar!, 'avatar170s')}
									alt={auth.name!}
								/>
							</Div>
							<Div class='profile-taste-heart'>
								<Icon />
							</Div>
							<Div class={['profile-taste-avatar', 'avatar']}>
								<img
									src={avatar(page.avatar, 'avatar170s')}
									alt={page.name}
								/>
							</Div>
						</Div>
						<Div class='profile-taste-valentine'>
							{tl(trans.valentine_header, {
								u: (
									<i class='profile-taste-valentine-subtle'>
										{page.name}
									</i>
								),
							})}
						</Div>
					</>
				)}
				<Div class='profile-taste-artists'>
					{tl(trans.you_share_artists_with, {
						artists: (
							<>
								{artists[0] && (
									<TasteArtist artist={artists[0]} />
								)}
								{artists[1] && (
									<>
										{tl(trans.comma)}
										<TasteArtist artist={artists[1]} />
									</>
								)}
								{artists[2] && (
									<>
										{tl(trans.and)}
										<TasteArtist artist={artists[2]} />
									</>
								)}
							</>
						),
					})}
				</Div>
			</Div>
			{artists.length > 0 && (
				<Div class='profile-taste-lower'>
					<SeeMore opens={taste_menu}>
						{tl(trans.view_details)}
					</SeeMore>
				</Div>
			)}
		</Section>
	);

	return taste_wrap;
}
