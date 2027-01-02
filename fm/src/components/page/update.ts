/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2027 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { root } from '@/build/page';
import { set_storage } from '@/build/tools';
import { tl, trans } from '@/build/trans';
import { version } from '@/main';
import { notify } from '../dialog/notify';
import { request_changelog } from '../news';
import { keys } from '../settings/storage';
import { register_activity } from '../shared/activity';
import { icons } from '../shared/icon';

export function reset_update_status() {
	set_storage(keys.update_required, 'false');
	set_storage(keys.update_checked_date, new Date().toString());
}

export function notify_if_new_update() {
	const last_version_used =
		localStorage.getItem(keys.last_version_used) || '';

	// enter first-time setup
	if (last_version_used == '') {
		window.location.href = `${root}bleh/setup`;
		set_storage(keys.last_version_used, version.build);
		register_activity('install_bleh', [], `${root}bleh`);
		return;
	}

	// otherwise, it's a usual update
	if (last_version_used != version.build) {
		notify({
			title: tl(trans.you_are_up_to_date),
			body: tl(trans.updated.notification, {
				v: `${version.build}.${version.sku}`,
			}),
			persist: true,
			icon: icons.update,
		});
		register_activity(
			'update_bleh',
			[{ name: version.build, type: 'bleh' }],
			`${root}bleh`,
		);
		set_storage(keys.last_version_used, version.build);

		reset_update_status();

		request_changelog();
	}
}
