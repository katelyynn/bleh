/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { auth, root } from '@/build/page.ts';
import { tl, trans } from '@/build/trans';
import { Select, SelectOption } from '@/components/select/select.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { useSettings } from '@/page.tsx';
import { createRef } from 'jsx-dom';
import { Alert, AlertElement } from '../text/alert';

interface UserSelectProps {
	ref?: ReturnType<typeof createRef<UserSelectElement>>;
	value?: string;
	onChange?: (v: string) => void;
	showAuth?: boolean;
	inSettings?: boolean;
}

type UserSelectElement = HTMLDivElement & {
	value: string;
};

export function UserSelect({
	ref,
	value,
	onChange,
	showAuth = true,
	inSettings,
}: UserSelectProps) {
	let values: SelectOption[] = [];

	const elem = (<div className='user-select' ref={ref} />) as UserSelectElement;

	function update() {
		const starred = useSettings.get('starred_friend') as string;
		const friends = (useSettings.get('friends') as string[]).filter(
			(friend) => friend != starred,
		);

		values = [];

		if (showAuth) {
			values.push({
				text: auth.name,
				value: auth.name!,
			});
		}

		if (starred) {
			values.push({
				text: () => (
					<>
						{starred}
						<span className={['star-icon', 'colourful']}>
							<Icon name={icons.starred_friend} />
						</span>
					</>
				),
				value: starred,
			});
		}

		friends.forEach((friend) => {
			values.push({
				text: friend,
				value: friend,
			});
		});

		elem.replaceChildren(
			<Select
				value={value}
				values={values}
				allowArbitrary
				onChange={set}
				inSettings={inSettings}
			/>,
		);
	}

	update();

	function set(v: string) {
		value = v;

		if (onChange) onChange(v);

		update();
	}

	Object.defineProperty(elem, 'value', {
		get() {
			return value;
		},
		set(v: string) {
			set(v);
		},
	});

	useSettings.on('friends', update);
	useSettings.on('starred_friend', update);

	return elem;
}

export function NoFriendsAlert() {
	const elem = (
		<Alert className='no-friends-alert' type='info'>
			{tl(trans.better_with_friends, {
				add_friend: (
					<a href={`${root}bleh/profile?setting=friends`}>
						{tl(trans.better_with_friends.add_friend)}
					</a>
				),
			})}
		</Alert>
	) as AlertElement;

	function update() {
		const friends = useSettings.get('friends') as string[];

		elem.hidden = friends.length > 0;
	}

	update();
	useSettings.on('friends', update);

	return elem;
}
