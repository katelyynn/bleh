/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { tl, trans } from '@/build/trans';
import { Placeholder } from '../loading/placeholder';

export type OracleCreditType =
	'vocal' | 'recording' | 'mix' | 'engineer' | 'writer';

export type FormattedOracleCredits = Partial<
	Record<OracleCreditType, FormattedOracleCredit[]>
>;

interface FormattedOracleCredit {
	name: string;
	attributes: string[];
}

interface OracleCreditsProps {
	name: string;
	credits: FormattedOracleCredits;
}

export function OracleCredits({ name, credits }: OracleCreditsProps) {
	const order = ['vocal', 'recording', 'mix', 'engineer', 'writer'];

	const grouped = Object.entries(credits).sort(([a], [b]) => {
		const a_index = order.indexOf(a);
		const b_index = order.indexOf(b);

		if (a_index == -1) return 1;
		if (b_index == -1) return -1;

		return a_index - b_index;
	});

	return (
		<div className='oracle-credits'>
			{grouped.length > 0 ? (
				grouped.map(([type, artists]) => (
					<OracleCredit type={type} credits={artists} />
				))
			) : (
				<Placeholder face='(๑/////๑ " )'>
					{tl(trans.oracle_no_credits)}
				</Placeholder>
			)}
		</div>
	);
}

interface OracleCreditProps {
	type: OracleCreditType;
	credits: FormattedOracleCredit[];
}

export function OracleCredit({ type, credits }: OracleCreditProps) {
	const text = trans.hasOwnProperty(`oracle_${type}`)
		? tl(trans[`oracle_${type}`])
		: `${type} (unknown, please report as bug)`;

	return (
		<div className='oracle-credit-group'>
			<h4 className='oracle-credit-group-title'>{text}</h4>
			<div className='oracle-credit-list'>
				{credits.map((credit, i) => (
					<>
						<OracleCreditArtist
							name={credit.name}
							attributes={credit.attributes}
						/>
						{i < credits.length - 1 && ', '}
					</>
				))}
			</div>
		</div>
	);
}

function OracleCreditArtist({ name, attributes }: FormattedOracleCredit) {
	return (
		<div className='oracle-credit'>
			<a className='oracle-credit-link'>
				{name}
				{attributes.length > 0 && (
					<span className='oracle-credit-attributes'>
						({attributes.join(', ')})
					</span>
				)}
			</a>
		</div>
	);
}
