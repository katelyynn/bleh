/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans.ts';
import { Button } from '@/components/button/button.tsx';
import { Icon, icons } from '@/components/shared/icon.tsx';
import { version } from '@/main.js';
import { WithChildren } from '@/types/generic.tsx';
import { DateTime } from 'luxon';

export function NewsTitle() {
	return (
		<h1 className={['news-title']}>
			{tl(trans.the_bleh_times, {
				b: <i className={['news-title-label']}>{version.brand}</i>,
			})}
		</h1>
	);
}

interface NewsDateProps {
	version: string;
}

export function NewsDate({ version }: NewsDateProps) {
	const date = version_to_date(version);

	return (
		<h2 className={['news-date']}>
			{DateTime.fromISO(date).toLocaleString(DateTime.DATE_HUGE)}
		</h2>
	);
}

export function NewsPieces({ children }: WithChildren) {
	return <div className='news-pieces'>{children}</div>;
}

export function NewsPieceMain({ children }: WithChildren) {
	return <div className='news-piece-main'>{children}</div>;
}

export function NewsPieceBack({ children }: WithChildren) {
	return <div className='news-piece-back'>{children}</div>;
}

export function NewsPieceBack2({ children }: WithChildren) {
	return <div className='news-piece-back-2'>{children}</div>;
}

export function version_to_date(v: string) {
	return v.replace(/^(\d{4})\.(\d{2})(\d{2}).*$/, '$1-$2-$3');
}

interface NewsActionProps {
	disabled?: boolean;
	onClick: () => void;
	type: 'prev' | 'next';
}

type NewsActionElement = HTMLButtonElement & {
	disabled: boolean;
};

export function NewsAction({ disabled, onClick, type }: NewsActionProps) {
	const text = type == 'prev' ? tl(trans.prev) : tl(trans.next);

	return (
		<Button
			chibi
			className='news-update-action'
			tooltip={text}
			onClick={onClick}
			disabled={disabled}
		>
			<Icon
				name={type == 'prev' ? icons.chevronLeft : icons.chevronRight}
			/>
			{text}
		</Button>
	) as NewsActionElement;
}
