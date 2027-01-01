/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { song_tag, SongTags } from '@/components/track/song_tag.tsx';

interface TrackMenuPreviewProps {
	type?: 'track' | 'album';
	image?: string;
	name: string;
	tags?: song_tag[];
	artist: string;
	album?: string;
	timestamp?: string;
}

export function TrackMenuPreview({
	type = 'track',
	image,
	name,
	tags,
	artist,
	album,
	timestamp,
}: TrackMenuPreviewProps) {
	return (
		<div className='track-preview'>
			<div className='track-preview-image'>
				<div className='inner-image'>
					{image ? (
						<img src={image} alt={name} />
					) : (
						<img className='missing-track' />
					)}
				</div>
			</div>
			<div className='track-preview-info'>
				<h5 className={['track-preview-text', 'track-preview-title']}>
					{name}
				</h5>
				<p className={['track-preview-text', 'track-preview-title']}>
					{artist}
				</p>
				{tags && <SongTags tags={tags} />}
				{type == 'track' && album && (
					<p className={['track-preview-text', 'track-preview-album']}>
						{album}
					</p>
				)}
				{timestamp && (
					<p
						className={[
							'track-preview-text',
							'track-preview-timestamp',
						]}
					>
						{timestamp}
					</p>
				)}
			</div>
		</div>
	);
}
