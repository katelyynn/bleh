/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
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
			className='taste-artist'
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
		<Section className={['profile-taste', 'colourful']} data-taste={tier}>
			<Div className='profile-taste-texture'>
				<Icon />
				<Icon />
				<Icon />
			</Div>
			<Div className='profile-taste-top'>
				<Div className={['profile-taste-top-badges']}>
					<Div className='profile-taste-top-icon'>
						<Icon />
						{!['super', 'very_low'].includes(tier) && (
							<Icon className='profile-taste-top-icon-back' />
						)}
					</Div>
					<Div className='profile-taste-top-badge-percent'>
						{percentage.slice(0, -1)}
						<span className='percent-marker'>%</span>
					</Div>
					<Div className='profile-taste-top-badge-formal'>{formal}</Div>
				</Div>
				<div className={['profile-taste-top-bar']}>
					<Div
						className={['profile-taste-top-bar-fill']}
						style={{ width: percentage }}
					/>
				</div>
			</Div>
			<Div className='profile-taste-middle'>
				{valentine && (
					<>
						<Div className='profile-taste-valentine-top'>
							<Div className={['profile-taste-avatar', 'avatar']}>
								<img
									src={avatar(auth.avatar!, 'avatar170s')}
									alt={auth.name!}
								/>
							</Div>
							<Div className='profile-taste-heart'>
								<Icon />
							</Div>
							<Div className={['profile-taste-avatar', 'avatar']}>
								<img
									src={avatar(page.avatar, 'avatar170s')}
									alt={page.name}
								/>
							</Div>
						</Div>
						<Div className='profile-taste-valentine'>
							{tl(trans.valentine_header, {
								u: (
									<i className='profile-taste-valentine-subtle'>
										{page.name}
									</i>
								),
							})}
						</Div>
					</>
				)}
				<Div className='profile-taste-artists'>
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
				<Div className='profile-taste-lower'>
					<SeeMore opens={taste_menu}>
						{tl(trans.view_details)}
					</SeeMore>
				</Div>
			)}
		</Section>
	);

	return taste_wrap;
}
