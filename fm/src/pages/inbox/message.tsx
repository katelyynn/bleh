/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { root } from '@/build/page.ts';
import {
	avatar,
	patch_avatar,
	style_name_from_badge,
} from '@/components/shared/avatar.tsx';
import { WithChildren } from '@/types/generic.tsx';
import { createRef } from 'jsx-dom';

interface MessageSenderProps {
	image: string;
	name: string;
}

export function MessageSender({ image, name }: MessageSenderProps) {
	const avi = createRef();

	const elem = (
		<div className={['message-sender', 'colourful']}>
			<div className='inbox-message-sender-avatar'>
				<span className='avatar' ref={avi}>
					<img src={avatar(image, 'avatar170s')} loading='lazy' />
				</span>
			</div>
			<a className='inbox-message-sender-name' href={`${root}user/${name}`}>
				{name}
			</a>
		</div>
	);

	const your_badge = patch_avatar(avi.current, name);
	style_name_from_badge(elem, your_badge);

	return elem;
}

export function MessageContent({ children }: WithChildren) {
	return <div className='message-content'>{children}</div>;
}
