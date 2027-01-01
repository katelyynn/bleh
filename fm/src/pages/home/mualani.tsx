/**
 * bleh, an extension for the music site Last.fm
 * Copyright (c) 2024-2026 katelyn and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { log } from '@/build/log.ts';
import { auth, page } from '@/build/page';
import { sponsor_list } from '@/build/sponsor';
import {
	clamp_lit,
	clamp_sat,
	download_with_progress,
	rgb_to_oklch,
	sanitise,
} from '@/build/tools';
import { tl, trans } from '@/build/trans.ts';
import { TopAlbum } from '@/components/album/top_album.tsx';
import {
	AvatarDecoration,
	decorations,
} from '@/components/avatar/decoration.tsx';
import { Button } from '@/components/button/button.tsx';
import { InboxButton } from '@/components/button/inbox';
import { HeatmapDates } from '@/components/date/heatmap';
import { HybridTimeframePicker } from '@/components/date/timeframe.tsx';
import { dialog, Modal, modal } from '@/components/dialog/dialog';
import { notify } from '@/components/dialog/notify';
import { status } from '@/components/dialog/status.js';
import { EventSmallCalendar } from '@/components/event/icon';
import { EventItem } from '@/components/event/item.tsx';
import { Input } from '@/components/input/input.tsx';
import { LoadingState } from '@/components/loading/loading';
import {
	LyricsSnippet,
	LyricsSnippetPlaceholder,
} from '@/components/lyrics/lyrics';
import { MarkdownField } from '@/components/markdown/field.tsx';
import { markdown, markdown_field } from '@/components/markdown/markdown';
import {
	MarkdownUsage,
	MarkdownUsageItem,
} from '@/components/markdown/usage.tsx';
import {
	MenuContents,
	MenuLabel,
	MenuSeparator,
} from '@/components/menu/menu.tsx';
import { ComparisonBars } from '@/components/minis/compare.tsx';
import { Listen, ListenBoard } from '@/components/music/listen.tsx';
import { validWordmarks, Wordmark } from '@/components/music/wordmark';
import { NewsTitle } from '@/components/news/news.tsx';
import { OracleCredits } from '@/components/oracle/credits';
import { PageHeaderPosition, PositionNumber } from '@/components/page/header';
import { checkup_page_structure } from '@/components/page/structure.tsx';
import { ProfileStreak } from '@/components/profile/streak.tsx';
import { ProfileTaste } from '@/components/profile/taste';
import { Range } from '@/components/range/range.tsx';
import { Carousel } from '@/components/select/carousel.tsx';
import { Select, SelectOption } from '@/components/select/select.tsx';
import { UserSelect } from '@/components/select/user.tsx';
import { Checkbox } from '@/components/settings/clickables/checkbox.tsx';
import { Keybind } from '@/components/settings/clickables/keybind.tsx';
import {
	List,
	ListAdd,
	ListCandidate,
	ListItem,
} from '@/components/settings/clickables/list.tsx';
import { Switch } from '@/components/settings/clickables/switch.tsx';
import { SettingGroup } from '@/components/settings/group.tsx';
import { ProfileSidebar } from '@/components/settings/previews/profile_sidebar.tsx';
import { SettingAction } from '@/components/settings/provider/action.tsx';
import { SettingCheckbox } from '@/components/settings/provider/checkbox.tsx';
import {
	ColourSwatch,
	SettingColour,
} from '@/components/settings/provider/colour.tsx';
import { SettingInfo } from '@/components/settings/provider/info.tsx';
import { SettingInput } from '@/components/settings/provider/input.tsx';
import { SettingKeybind } from '@/components/settings/provider/keybind.tsx';
import { SettingList } from '@/components/settings/provider/list.tsx';
import { MenuCheckbox } from '@/components/settings/provider/menu/checkbox.tsx';
import { MenuRadio } from '@/components/settings/provider/menu/radio';
import { MenuRange } from '@/components/settings/provider/menu/range';
import { MenuSwitch } from '@/components/settings/provider/menu/switch';
import { ProfileAccent } from '@/components/settings/provider/profile_accent.tsx';
import { ProfileBanner } from '@/components/settings/provider/profile_banner.tsx';
import {
	convert_name_fonts,
	convert_name_styles,
	NameStyles,
	ProfileName,
} from '@/components/settings/provider/profile_name.tsx';
import { SettingRadio } from '@/components/settings/provider/radio.tsx';
import { SettingRange } from '@/components/settings/provider/range.tsx';
import { SettingSelect } from '@/components/settings/provider/select.tsx';
import { SettingSwitch } from '@/components/settings/provider/switch.tsx';
import { SettingTheme } from '@/components/settings/provider/theme.tsx';
import { select_prepare_list } from '@/components/settings/select.ts';
import { setting } from '@/components/settings/settings';
import { keys } from '@/components/settings/storage.ts';
import { colour_type } from '@/components/settings/swatch.ts';
import { avatar } from '@/components/shared/avatar';
import { create_badge, load_badges } from '@/components/shared/badge';
import { Flag } from '@/components/shared/flag.tsx';
import {
	CancelIcon,
	Icon,
	icons,
	MinusIcon,
	PlusIcon,
	SaveIcon,
} from '@/components/shared/icon.tsx';
import { click_indicator } from '@/components/shared/indicator';
import { Tooltip } from '@/components/shared/tooltips.tsx';
import {
	ProfileSummaryBlock,
	ProfileSummaryBlocks,
} from '@/components/summary/block';
import { Tabbed } from '@/components/tab/tabbed.tsx';
import { Alert } from '@/components/text/alert.tsx';
import { SeeMore } from '@/components/text/see_more.tsx';
import { TextFlip } from '@/components/text/text_flip';
import { Track, Tracklist } from '@/components/track/track';
import {
	handle_error,
	register_background,
	update_page,
	useSettings,
} from '@/page';
import { useSeasons } from '@/page.tsx';
import { profile_bio_markdown_settings } from '@/pages/profile/about.tsx';
import { createRef, ReactNode } from 'jsx-dom';
import { html, render } from 'lighterhtml';
import { DateTime } from 'luxon';

export function mualani() {
	page.structure.container = document.body.querySelector('.page-content');
	try {
		page.structure.row = page.structure.container.querySelector('.row');
		page.structure.main = page.structure.row.querySelector('.col-main');
		page.structure.side = page.structure.row.querySelector('.col-sidebar');
	} catch {
		log('unable to find elements', 'page structure');
	}

	checkup_page_structure();

	register_background(avatar(auth.avatar, 'ar0'));

	page.type = 'bleh_mualani';
	page.avatar = auth.avatar!;
	page.name = auth.name!;
	page.subpage = '';

	log('status is', 'page', 'info', page);

	update_page();

	// remove error stuff cus we control this page
	page.structure.row.removeChild(page.structure.row.firstElementChild);
	page.structure.row.removeChild(page.structure.row.firstElementChild);

	page.structure.content?.classList.add('single-column');

	let md_body;
	const md_options = {
		allow_headers: true,
		allow_banners: true,
		allow_icons: true,
		allow_hue: true,
		allow_fonts: true,
		allow_socials: true,
		allow_alignment: true,
		allow_lists: true,
	};

	const colours = [
		[0, 0, 0],
		[64, 64, 64],
		[128, 128, 128],
		[255, 255, 255],
		[137, 105, 128],
		[217, 85, 102],
		[243, 179, 134],
		[122, 68, 205],
		[86, 126, 81],
		[188, 243, 211],
		[195, 121, 82],
		[26, 99, 253],
		[255, 0, 220],
		[255, 216, 0],
		[0, 127, 70],
		[38, 127, 0],
		[0, 255, 255],
		[12, 7, 34],
	];

	const link_text = `
        [links]
        https://x.com/ZZZ_EN
        https://twitter.com/ZZZ_EN
        https://open.spotify.com/album/4T7qu6MdxoGjzZPErRWgsO
        https://youtube.com
        https://github.com
        https://discord.com
        https://bandcamp.com
        https://soundcloud.com
        https://tiktok.com
        https://ko-fi.com
        https://patreon.com
        https://twitch.tv
        https://linktr.ee
        https://carrd.co
        https://music.apple.com
        https://music.youtube.com
        https://facebook.com
        https://discogs.com
        https://tidal.com
        https://record.club
        https://rateyourmusic.com
        https://albumoftheyear.org
        https://kyu.re
        https://katelyn.moe
        https://google.com
        https://mastodon.social
        https://bsky.app
        https://reddit.com
        [/links]
    `;

	let bars;

	const format_guest_features = createRef();
	const show_guest_features = createRef();

	const mouse = createRef();

	const colour = createRef();

	const md = createRef();
	const banner = createRef();
	const accent = createRef();
	const name = createRef();

	const textcontent = createRef();

	const c = JSON.parse(localStorage.getItem(keys.profile_cache) || '{}');
	const avi = c.evangelicgirl?.avatar;

	const wordmarks = createRef();

	const lyricSamples = [
		`Dayglow\nShe doesn't notice much\nTalk slow\nBreak the bottom out love\nIt's so cold\nI want to follow you home\n\nDayglow\nShe doesn't notice much\nBread molds\nPass the spoons around love\nIt's so cold\nI want to follow you home\n\nDown and again\nTake him off me\nRead and pretend\nPretty soon I'll be there soon\nI'll be there soon\n\nDayglow\nShe doesn't notice much\nWind blows\nShe takes time to come find\nIt's so cold\nI want to follow you home\n\nDayglow\nShe doesn't notice much\nTalk slow\nPass the spoons around\nBread molds\nDolls and pine needles\nWind blows\nShe takes time to come find\nIt's so cold\nI want to follow you home\nI want to follow you home`,
		`Look at ya, look at ya, look at ya, look at ya\nLook at ya, look at ya, look at ya, look at ya\nLook at ya, look at ya, look at ya, look at ya\nLook at ya, look at ya, look at ya, look at ya\nLadies and gentlemen, ladies-ladies and gentlemen\n\nAnd I always find, yeah, I always find somethin' wrong`,
		`Yeah\nRollin', rollin', rollin', got me stargazin' (Yeah)\nSippin' on purp, feelin' like the Barre Baby (It's lit)\nWhatever I downed, it got me goin' crazy (Yah)\nPsychedelics got me goin' crazy (Alright)\nI was always high up on the lean (yeah, yeah)\nThen this girl came here to save my life\nGirl, look to the sky, down on my knees (Straight up)\nOut of nowhere, you came here to stay the night, in the night-time (Woo, yeah)\n\nRollin', rollin', rollin', got me stargazin' (Roll)\nPsychedelics got me goin' crazy (Oh no)\nNiggas femalin', they excellin' (Yeah)\nAre they intellin'? (What you tellin'?)\nWe propellin', up top with Ellen, uh (With the choppers)\nKill the jealous with propane repellent\nGot me goin' crazy (It's lit)\nOn tour, we'll tell 'em, we brought the section (Gang)\nThey keep on callin' up, it's getting hectic (Brrt)\nLike we projected\nSo we cut the plug, he's interjected (Got me goin' crazy)\nRollin', rollin', rollin', got me stargazin' (Yeah)\nSippin' on purp, feelin' like the Barre Baby (It's lit)\nWhatever I downed, it got me goin' crazy (Yah)\nPsychedelics got me goin' crazy (Alright)\nI was always high up on the lean (yeah, yeah)\nThen this girl came here to save my life\nGirl, look to the sky, down on my knees (Straight up)\nOut of nowhere, you came here to stay the night, in the night-time (Woo, yeah)\n\nGot me goin' crazy\n\nOkay, I been up for some days, I ain't got time to lay\nJust to drown out all these thoughts, I tried all kind of things\nIf I take you to my past you will be traumatized\nGot a thousand kids outside that's tryna come alive\n'99, took AstroWorld, it had to relocate\nTold the dawgs I'd bring it back, it was a seal of faith\nBefore no car notes, baby girl, she played the tourist guide\nGot the keys into my city, now she know the rides\nGot new money, got new problems, got new enemies\nWhen you make it to the top, that's the amenities\nPackin' out Toyota like I'm in the league\nAnd it ain't a mosh pit if ain't no injuries\nI got 'em stage divin' out the nosebleeds (Alright, alright, alright)\nAnd she hit that booger sugar 'til her nose bleed (Alright, alright, alright)\nBounce that shit forever, she on both knees\nShe was talkin' 'bout forever, got a whole week (Alright, alright, alright)\nPlus she know my baby mama is a trophy\nShe be throwing up them B's, feel like we both bleed\nShe keep my dick jumpin' up, I feel like I'm Moby\nI'm way too gold for this beef, feel like I'm Kobe, yeah\nThis right here is astronomical\nI see you picked up all my ways, I feel responsible\nThey tryna say that all my problems is improbable\nThey keep itching at my spirit, I'm diabolical\nYa feel me?`,
	];

	page.structure.main!.replaceChildren(
		<>
			<section>
				<DemoGrid>
					<DemoItem label='Button'>
						<Button>Button</Button>
						<Button primary>Button</Button>
						<Button disabled>Button</Button>
						<Button primary disabled>
							Button
						</Button>
						<Button loading>Button</Button>
						<Button primary loading>
							Button
						</Button>
						<Button>
							<SaveIcon />
							Button
						</Button>
						<Button primary>
							<SaveIcon />
							Button
						</Button>
						<Button>
							<CancelIcon />
							Button
						</Button>
						<Button primary>
							<CancelIcon />
							Button
						</Button>
						<Button>
							<PlusIcon />
							Button
						</Button>
						<Button primary>
							<PlusIcon />
							Button
						</Button>
						<Button>
							<MinusIcon />
							Button
						</Button>
						<Button primary>
							<MinusIcon />
							Button
						</Button>
					</DemoItem>
					<DemoItem label='SeeMore'>
						<SeeMore>See more</SeeMore>
						<SeeMore iconPlacement='left'>See more</SeeMore>
						<SeeMore icon={icons.external}>See more</SeeMore>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='SettingAction'>
						<SettingGroup>
							<SettingAction
								name='Setting name'
								body='Setting body'
							>
								action goes here!!
							</SettingAction>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingInfo'>
						<SettingGroup>
							<SettingInfo
								name='Setting name'
								body='Setting body'
							>
								info goes here!!
							</SettingInfo>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='Switch'>
						<Switch />
						<Switch checked />
					</DemoItem>
					<DemoItem label='Checkbox'>
						<Checkbox />
						<Checkbox checked />
					</DemoItem>
					<DemoItem label='SettingSwitch'>
						<SettingGroup>
							<SettingSwitch
								name='Setting name'
								body='Setting body'
							/>
							<SettingSwitch name='Setting name' />
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingCheckbox'>
						<SettingGroup>
							<SettingCheckbox
								name='Setting name'
								body='Setting body'
							/>
							<SettingCheckbox name='Setting name' />
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='SettingSwitch (binded to underline_links)'>
						<SettingGroup>
							<SettingSwitch bind='underline_links' />
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingSwitch (testing compatibility)'>
						<SettingGroup>
							<SettingSwitch bind='format_guest_features' />
							<SettingSwitch bind='show_guest_features' />
							<SettingSwitch name='example' />
						</SettingGroup>
						<SettingGroup>
							<SettingSwitch bind='format_guest_features' />
							<SettingSwitch bind='show_guest_features' />
							<SettingSwitch name='example' />
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingSwitch (tracking mouse enter and leave)'>
						<p ref={mouse}>Not hovered</p>
						<SettingGroup>
							<SettingSwitch
								name='Hover to update the above'
								onMouseEnter={() => {
									mouse.current.textContent = 'Hovered';
								}}
								onMouseLeave={() => {
									mouse.current.textContent = 'Not hovered';
								}}
							/>
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Keybind'>
						<Keybind value='⌘' />
						<Keybind value='⇧' />
						<Keybind value='⌥' />
						<Keybind value='⌃' />
						<Keybind value='⏎' />
						<Keybind value='⎋' />
						<Keybind value='⌫' />
					</DemoItem>
					<DemoItem label='Keybind (interactable)'>
						<Keybind value='⌘' />
						<Keybind value='A' interact />
					</DemoItem>
					<DemoItem label='SettingKeybind'>
						<SettingGroup>
							<SettingKeybind
								name='Setting name'
								body='Setting body'
								value={['⌘', 'A']}
							/>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingKeybind (binded to rabbit_primary)'>
						<SettingGroup>
							<SettingKeybind bind='rabbit_primary' />
							<SettingKeybind bind='rabbit_primary' />
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Input'>
						<Input />
						<Input type='number' />
						<Input type='password' />
						<Input type='colour' />
					</DemoItem>
					<DemoItem label='Input (textarea)'>
						<Input type='textarea' />
					</DemoItem>
					<DemoItem label='SettingInput'>
						<SettingGroup>
							<SettingInput
								name='Setting name'
								body='Setting body'
							/>
							<SettingInput
								name='Setting name'
								body='Setting body'
								showLabel={false}
							/>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingInput (binded to font)'>
						<SettingGroup>
							<SettingInput bind='font' />
							<SettingInput bind='font' showLabel={false} />
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Select'>
						<Select
							onChange={(v) => {
								notify({ title: `value is ${v}` });
							}}
							values={[
								{
									value: 'hello',
									text: 'Hello',
								},
								{
									value: 'world',
									text: 'World',
								},
							]}
						/>
					</DemoItem>
					<DemoItem label='Select (with advanced stuff)'>
						<Select
							onChange={(v) => {
								notify({ title: `value is ${v}` });
							}}
							values={[
								{
									text: 'See below',
								},
								{
									value: 'hello',
									text: 'Hello',
								},
								{
									text: 'sep',
								},
								{
									value: 'world',
									text: 'World',
								},
							]}
						/>
					</DemoItem>
					<DemoItem label='Select (with advanced stuff and arbitrary)'>
						<Select
							allowArbitrary
							onChange={(v) => {
								notify({ title: `value is ${v}` });
							}}
							values={[
								{
									text: 'See below',
								},
								{
									value: 'hello',
									text: 'Hello',
								},
								{
									value: 'hello2',
									text: 'Hello2',
								},
								{
									value: 'hello3',
									text: 'Hello3',
								},
								{
									text: 'sep',
								},
								{
									value: 'world',
									text: 'World',
								},
							]}
						/>
					</DemoItem>
					<DemoItem label='SettingSelect'>
						<SettingGroup>
							<SettingSelect
								name='Select body'
								values={[
									{
										value: 'hello',
										text: 'Hello',
									},
									{
										value: 'world',
										text: 'World',
									},
								]}
							/>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingSelect (binded to starred_friend)'>
						<SettingGroup>
							<SettingSelect
								bind='starred_friend'
								values={select_prepare_list([
									{ value: '', text: tl(trans.none) },
									...(useSettings.get('friends') as string[]),
								])}
							/>
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='SettingTheme'>
						<SettingTheme
							theme={{
								id: useSettings.get('theme') as string,
								adaptive: useSettings.get(
									'theme_schedule',
								) as boolean,
								theme_day: useSettings.get(
									'theme_day',
								) as string,
								theme_night: useSettings.get(
									'theme_night',
								) as string,
							}}
						/>
						<SettingTheme
							theme={{
								id: useSettings.get('theme') as string,
								adaptive: useSettings.get(
									'theme_schedule',
								) as boolean,
								theme_day: useSettings.get(
									'theme_day',
								) as string,
								theme_night: useSettings.get(
									'theme_night',
								) as string,
							}}
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Range'>
						<Range max={100} step={1} />
					</DemoItem>
					<DemoItem label='SettingRange'>
						<SettingGroup>
							<SettingRange
								name='Setting body'
								max={100}
								step={1}
							/>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingRange (binded to gloss)'>
						<SettingGroup>
							<SettingRange bind='gloss' />
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingRange (binded to noise)'>
						<SettingGroup>
							<SettingRange bind='noise' />
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='ColourSwatch'>
						<ColourSwatch
							colour={{
								type: 'colour',
							}}
						/>
						<ColourSwatch
							colour={{
								type: 'colour',
							}}
							active
						/>
					</DemoItem>
					<DemoItem label='SettingColour'>
						<SettingColour
							colour={{
								type: useSettings.get(
									'accent_type',
								) as colour_type,
								hue: useSettings.get('hue') as number,
								sat: useSettings.get('sat') as number,
								lit: useSettings.get('lit') as number,
							}}
							season={{
								id: 'christmas',
								start: DateTime.fromISO('2026-08-05'),
								end: DateTime.fromISO('2026-08-05'),
								snowflakes: {
									state: false,
								},
							}}
							recents={[
								{
									hue: 210,
									sat: 1,
									lit: 1,
								},
								{
									hue: 300,
									sat: 1.5,
									lit: 0.85,
								},
								{
									hue: 20,
									sat: 1.3,
									lit: 1.05,
								},
								{
									hue: 40,
									sat: 1.3,
									lit: 1.05,
								},
								{
									hue: 20,
									sat: 1.3,
									lit: 1.05,
								},
								{
									hue: 180,
									sat: 1.3,
									lit: 1.05,
								},
								{
									hue: 20,
									sat: 1.3,
									lit: 1.05,
								},
								{
									hue: 120,
									sat: 1.3,
									lit: 1.05,
								},
								{
									hue: 20,
									sat: 1.6,
									lit: 0.9,
								},
								{
									hue: 70,
									sat: 1.5,
									lit: 1.05,
								},
								{
									hue: 20,
									sat: 1.3,
									lit: 1.05,
								},
								{
									hue: 90,
									sat: 1.3,
									lit: 1.05,
								},
							]}
						/>
						<SettingColour
							colour={{
								type: useSettings.get(
									'accent_type',
								) as colour_type,
								hue: useSettings.get('hue') as number,
								sat: useSettings.get('sat') as number,
								lit: useSettings.get('lit') as number,
							}}
						/>
						<SettingSwitch bind='seasonal' />
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='SettingRadio'>
						<SettingGroup>
							<SettingRadio
								name='Setting name'
								body='Setting body'
								value='hello'
								values={{
									hello: {
										name: 'Hello',
									},
									world: {
										name: 'World',
									},
								}}
							/>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingRadio (binded to track_album_name_location)'>
						<SettingGroup>
							<SettingRadio bind='track_album_name_location' />
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='List'>
						<List>
							<ListItem name='List item' />
							<ListItem name='List item' />
							<ListItem name='List item' />
							<ListAdd />
						</List>
						<List>
							<ListCandidate name='List item' />
							<ListCandidate name='List item' />
							<ListCandidate name='List item' />
						</List>
					</DemoItem>
					<DemoItem label='SettingList'>
						<SettingGroup>
							<SettingList
								name='Setting name'
								body='Setting body'
								value={['hello', 'world']}
								values={{
									hello: {
										name: 'Hello',
									},
									world: {
										name: 'World',
									},
								}}
							/>
							<SettingList
								name='Setting name'
								body='Setting body'
								value={['hello', 'world']}
							/>
							<SettingList
								name='Setting name'
								body='Setting body'
								value={['hello']}
								values={{
									hello: {
										name: 'Hello',
									},
									world: {
										name: 'World',
									},
								}}
								predefined
							/>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingList (binded to friends)'>
						<SettingGroup>
							<SettingList bind='friends' />
						</SettingGroup>
					</DemoItem>
					<DemoItem label='SettingList (binded to navigation_items)'>
						<SettingGroup>
							<SettingList bind='navigation_items' />
							<SettingList
								bind='navigation_items'
								values={page.state.quick_access_items}
							/>
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Markdown (music links)'>
						<div className='markdown-body'>
							{markdown(link_text, { allow_socials: true })}
						</div>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='EventItem'>
						<EventItem
							date='2026-08-14T00:00:00'
							title='BST Hyde Park: Sabrina Carpenter'
							artists={[
								'Sabrina Carpenter',
								'Amber Mark',
								'beabadoobee',
								'Clairo',
								'DellaXOZ',
								'Luvcat',
								'SOFY',
								'Sola',
							]}
							venue='Hyde Park'
							city='London'
							country='United Kingdom'
							attendance='going'
							attendance_text='You went'
							attendance_count='31 went'
							href='/event/4881572+BST+Hyde+Park:+Sabrina+Carpenter'
						/>
						<EventItem
							date='2026-08-14T00:00:00'
							title='BST Hyde Park: Sabrina Carpenter'
							artists={[
								'Sabrina Carpenter',
								'Amber Mark',
								'beabadoobee',
								'Clairo',
								'DellaXOZ',
								'Luvcat',
								'SOFY',
								'Sola',
							]}
							venue='Hyde Park'
							city='London'
							country='United Kingdom'
							attendance='maybe'
							attendance_text='You were interested'
							attendance_count='31 went'
							href='/event/4881572+BST+Hyde+Park:+Sabrina+Carpenter'
						/>
						<EventItem
							date='2026-08-14T00:00:00'
							title='BST Hyde Park: Sabrina Carpenter'
							artists={[
								'Sabrina Carpenter',
								'Amber Mark',
								'beabadoobee',
								'Clairo',
								'DellaXOZ',
								'Luvcat',
								'SOFY',
								'Sola',
							]}
							venue='Hyde Park'
							city='London'
							country='United Kingdom'
							attendance_count='31 went'
							href='/event/4881572+BST+Hyde+Park:+Sabrina+Carpenter'
						/>
						<EventItem
							date='2026-08-20T00:00:00'
							title='Tiffany Day'
							venue='Hyde Park'
							city='London'
							country='United Kingdom'
							attendance='going'
							attendance_text='You went'
							attendance_count='31 went'
							href='/event/4881572+BST+Hyde+Park:+Sabrina+Carpenter'
						/>
						<EventItem
							date='2026-08-20T00:00:00'
							title='Tiffany Day'
							venue='Hyde Park'
							city='London'
							country='United Kingdom'
							avatars={[
								<span
									className='avatar attendee-you-know-avatar'
									key={0}
								>
									<img src={auth.avatar} />
								</span>,
								<span
									className='avatar attendee-you-know-avatar'
									key={1}
								>
									<img src={auth.avatar} />
								</span>,
							]}
							attendance='going'
							attendance_text='You went'
							attendance_count='31 went'
							href='/event/4881572+BST+Hyde+Park:+Sabrina+Carpenter'
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Flag'>
						<Flag code='GB' />
						<Flag code='GB-SCT' />
						<Flag code='US' />
						<Flag code='DE' />
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='TopAlbum'>
						<TopAlbum
							name='test'
							artist='test2'
							href='/music/test2/test'
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Tabbed'>
						<Tabbed
							page='hello'
							pages={{
								hello: {
									icon: icons.accent,
									label: 'Hello',
									content: <p>hello!!</p>,
								},
								world: {
									icon: icons.cut,
									label: 'World',
									content: <p>hello world!!</p>,
								},
							}}
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='ProfileStreak'>
						<ProfileStreak loading />
						<ProfileStreak />
						<ProfileStreak
							artist={{ count: 14, name: 'Tiffany Day' }}
						/>
						<ProfileStreak
							artist={{ count: 50, name: 'Tiffany Day' }}
						/>
						<ProfileStreak
							artist={{ count: 100, name: 'Tiffany Day' }}
						/>
						<ProfileStreak
							artist={{ count: 50, name: 'Tiffany Day' }}
							album={{ count: 50, name: 'HALO' }}
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Alert'>
						<Alert margin={false}>test alert</Alert>
						<Alert type='danger' margin={false}>
							test alert
						</Alert>
						<Alert type='error' margin={false}>
							test alert
						</Alert>
						<Alert type='success' margin={false}>
							test alert
						</Alert>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='MarkdownField'>
						<MarkdownField
							elem={(<textarea />) as HTMLTextAreaElement}
						/>
						<MarkdownField
							elem={(<textarea />) as HTMLTextAreaElement}
							onChange={(v) => {
								console.info('value', v);
								banner.current.markdown = v;
								accent.current.markdown = v;
								name.current.markdown = v;
							}}
							ref={md}
							options={profile_bio_markdown_settings}
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='ProfileBanner'>
						<SettingGroup>
							<ProfileBanner
								markdown=''
								onChange={(v: string) => (md.current.value = v)}
								ref={banner}
							/>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='ProfileAccent'>
						<SettingGroup>
							<ProfileAccent
								markdown=''
								onChange={(v: string) => (md.current.value = v)}
								ref={accent}
							/>
						</SettingGroup>
					</DemoItem>
					<DemoItem label='ProfileName'>
						<SettingGroup>
							<ProfileName
								markdown=''
								onChange={(v: string) => (md.current.value = v)}
								ref={name}
							/>
						</SettingGroup>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Carousel'>
						<Carousel
							values={[
								{
									value: 'hello',
									display: () => 'Hello',
								},
								{
									value: 'world',
									display: () => 'world',
								},
								{
									value: 'hello1',
									display: () => 'Hello1',
								},
								{
									value: 'world2',
									display: () => 'world2',
								},
							]}
						/>
					</DemoItem>
					<DemoItem label='Carousel (NameStyles)'>
						<NameStyles
							value=''
							values={convert_name_fonts(page.state.fonts)}
						/>
						<NameStyles value='' values={convert_name_styles()} />
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='News'>
						<NewsTitle />
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='HybridTimeframePicker'>
						<HybridTimeframePicker />
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Translations'>
						<div ref={textcontent} />
						<div>
							{tl(trans.page_templates.type, {
								page: 0,
								brand: 1,
							})}
						</div>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='MarkdownUsage'>
						<Tooltip>
							<MarkdownUsage>
								<MarkdownUsageItem
									type='banner'
									value='https://yuzu.pet/really/long/link/that/goes/here/ummmmm'
								/>
								<MarkdownUsageItem
									type='accent'
									value='238, 0.5, 0.2'
								/>
								<MarkdownUsageItem
									type='font'
									value='yuzu cute out'
								/>
							</MarkdownUsage>
						</Tooltip>
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='menu'>
				<DemoGrid>
					<DemoItem label='Menu settings'>
						<MenuContents>
							<MenuCheckbox name='Setting name' />
							<MenuCheckbox bind='solarium' />
							<MenuSeparator />
							<MenuRadio
								name='Setting name'
								value='hello'
								values={{
									hello: {
										name: 'Hello',
									},
									world: {
										name: 'World',
									},
								}}
							/>
							<MenuRadio bind='branding_type' />
							<MenuSwitch name='Setting name' />
							<MenuSeparator />
							<MenuLabel>Cool stuff</MenuLabel>
							<MenuCheckbox name='Setting name' />
							<MenuSwitch name='Setting name' />
							<MenuSeparator />
							<MenuRange name='Setting name' max={100} step={1} />
							<MenuRange bind='gloss' />
						</MenuContents>
					</DemoItem>
					<DemoItem label='Menu settings'>
						<MenuContents>
							<MenuLabel>Cool stuff</MenuLabel>
							<MenuCheckbox name='Setting name' />
							<MenuCheckbox bind='solarium' />
							<MenuRadio
								name='Setting name'
								value='hello'
								values={{
									hello: {
										name: 'Hello',
									},
									world: {
										name: 'World',
									},
								}}
							/>
							<MenuRadio bind='branding_type' />
							<MenuSeparator />
							<MenuLabel>Cool stuff</MenuLabel>
							<MenuSwitch name='Setting name' />
							<MenuCheckbox name='Setting name' />
						</MenuContents>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='ProfileSidebar'>
						<ProfileSidebar />
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='UserSelect'>
						<UserSelect />
					</DemoItem>
					<DemoItem label='UserSelect (no auth)'>
						<UserSelect showAuth={false} />
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Listen'>
						<ListenBoard>
							<Listen name='dressupdarling' />
							<Listen name='dressupdarling' plays={10} />
							<Listen
								name='dressupdarling'
								image={auth.avatar!}
							/>
							<Listen
								name='dressupdarling'
								image={auth.avatar!}
								plays={10}
							/>
						</ListenBoard>
					</DemoItem>
					<DemoItem label='Listen'>
						<ListenBoard>
							<Listen name='dressupdarling' plays={1000} />
							<Listen name='evangelicgirl' plays={100} />
							<Listen name='satisfeita' plays={10} />
							<Listen name='LAST.HQ' plays={10} />
							<Listen name='readandpretend' plays={10} />
						</ListenBoard>
					</DemoItem>
					<DemoItem label='Listen'>
						<ListenBoard>
							<Listen
								name='dressupdarling'
								plays={50000}
								artist
							/>
							<Listen name='evangelicgirl' plays={20000} artist />
							<Listen name='satisfeita' plays={5000} artist />
							<Listen name='LAST.HQ' plays={500} artist />
							<Listen name='readandpretend' plays={10} artist />
						</ListenBoard>
					</DemoItem>
					<DemoItem label='Listen'>
						<ListenBoard
							url={sanitise('Sabrina Carpenter')}
							others={34}
						>
							<Listen
								name='dressupdarling'
								artist
								url={sanitise('Sabrina Carpenter')}
							/>
							<Listen
								name='dressupdarling'
								artist
								url={sanitise('Sabrina Carpenter')}
								waitForHover
							/>
							<Listen
								name='evangelicgirl'
								artist
								url={sanitise('Sabrina Carpenter')}
								waitForHover
							/>
							<Listen name='satisfeita' plays={10} artist />
							<Listen name='LAST.HQ' plays={50} artist />
							<Listen name='readandpretend' plays={10} artist />
						</ListenBoard>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='ComparisonBars'>
						<ComparisonBars
							you={{
								avatar: auth.avatar!,
								plays: 120,
								link: '#',
							}}
							other={{
								avatar: avi,
								plays: 90,
								link: '#',
							}}
							shared={120 + 90}
						/>
					</DemoItem>
					<DemoItem label='ComparisonBars'>
						<ComparisonBars
							you={{
								avatar: auth.avatar!,
								plays: 90,
								link: '#',
							}}
							other={{
								avatar: avi,
								plays: 120,
								link: '#',
							}}
							shared={120 + 90}
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Brand'>
						<div className='brand-container-demo'>
							<BrandDemo />
						</div>
						<div className='brand-container-demo'>
							<BrandDemo mask />
						</div>
						<div className='brand-container-demo empty'>
							<BrandDemo />
							<BrandDemo small />
						</div>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Notification'>
						<Button
							onClick={() =>
								notify({
									title: 'hello world',
									body: 'this is a body',
								})
							}
						>
							Open notification
						</Button>
					</DemoItem>
					<DemoItem label='Notification (persistent)'>
						<Button
							onClick={() =>
								notify({
									title: 'hello world',
									body: 'this is a body',
									persist: true,
								})
							}
						>
							Open notification
						</Button>
						<Button
							onClick={() =>
								notify({
									title: 'hello world',
									body: 'this is a body',
									persist: true,
									type: 'error',
								})
							}
						>
							Open notification
						</Button>
						<Button
							onClick={() =>
								notify({
									title: 'hello world',
									body: 'this is a body',
									persist: true,
									type: 'warning',
								})
							}
						>
							Open notification
						</Button>
						<Button
							onClick={() =>
								notify({
									title: 'hello world',
									body: 'this is a body',
									persist: true,
									type: 'success',
								})
							}
						>
							Open notification
						</Button>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='ModalV2'>
						<Modal
							title='Make mimi leader?'
							actions={[
								{
									children: (
										<>
											<Icon name={icons.crown} />
											Make her leader
										</>
									),
								},
							]}
						>
							This action cannot be undone.
						</Modal>
					</DemoItem>
					<DemoItem label='ModalV2'>
						<Modal
							title='Make mimi leader?'
							actions={[
								{
									colourful: true,
									className: 'delete',
									onClick: () => {
										notify({
											title: 'mimi:',
											body: 'I am your new leader',
										});
									},
									children: (
										<>
											<Icon name={icons.crown} />
											Make her leader
										</>
									),
								},
							]}
						>
							This action cannot be undone.
						</Modal>
					</DemoItem>
					<DemoItem label='ModalV2'>
						<Modal
							title='Make mimi leader?'
							close='back'
							actions={[
								{
									colourful: true,
									className: 'delete',
									onClick: () => {
										notify({
											title: 'mimi:',
											body: 'I am your new leader',
										});
									},
									children: (
										<>
											<Icon name={icons.crown} />
											Make her leader
										</>
									),
								},
							]}
						>
							This action cannot be undone.
						</Modal>
					</DemoItem>
					<DemoItem label='ModalV2'>
						<Modal
							title='Make mimi leader?'
							close={
								<>
									<Icon name={icons.maybe} />
									Reconsider
								</>
							}
							actions={[
								{
									colourful: true,
									className: 'delete',
									onClick: () => {
										notify({
											title: 'mimi:',
											body: 'I am your new leader',
										});
									},
									children: (
										<>
											<Icon name={icons.crown} />
											Make her leader
										</>
									),
								},
							]}
						>
							This action cannot be undone.
						</Modal>
					</DemoItem>
					<DemoItem label='ModalV2'>
						<Modal
							title='Make mimi leader?'
							canClose={false}
							actions={[
								{
									colourful: true,
									className: 'delete',
									onClick: () => {
										notify({
											title: 'mimi:',
											body: 'I am your new leader',
										});
									},
									children: (
										<>
											<Icon name={icons.crown} />
											Make her leader
										</>
									),
								},
							]}
						>
							This action cannot be undone.
						</Modal>
					</DemoItem>
					<DemoItem label='ModalV2 (with reference button)'>
						<Modal
							title='Make mimi leader?'
							canClose={false}
							actions={[
								{
									reference: (
										<button onClick={() => alert('hello')}>
											hello world
										</button>
									),
									colourful: true,
									className: 'delete',
									children: (
										<>
											<Icon name={icons.crown} />
											Make her leader
										</>
									),
								},
							]}
						>
							This action cannot be undone.
						</Modal>
					</DemoItem>
				</DemoGrid>
				<DemoGrid>
					<DemoItem label='ModalV2 (opener)'>
						<Button
							onClick={() => {
								modal({
									id: 'mimi',
									title: 'Make mimi leader?',
									body: 'This action cannot be undone.',
									close: (
										<>
											<Icon name={icons.maybe} />
											Reconsider
										</>
									),
									actions: [
										{
											colourful: true,
											className: 'delete',
											children: (
												<>
													<Icon name={icons.crown} />
													Make her leader
												</>
											),
										},
									],
								});
							}}
						>
							Open modal
						</Button>
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='Error'>
						<Button
							onClick={() =>
								handle_error(new SyntaxError('random message'))
							}
						>
							Force error
						</Button>
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='decoration'>
				<DemoGrid>
					<DemoItem label='AvatarDecoration'>
						{Object.keys(decorations).map((deco) => (
							<AvatarDecoration type={deco}>
								<div className={['avatar', 'demo-avatar']}>
									<img
										src={avatar(auth.avatar, 'avatar300s')}
									/>
								</div>
							</AvatarDecoration>
						))}
					</DemoItem>
					<DemoItem label='AvatarDecoration'>
						{Object.keys(decorations).map((deco) => (
							<AvatarDecoration type={deco}>
								<div className={['avatar', 'demo-avatar', 'small']}>
									<img
										src={avatar(auth.avatar, 'avatar300s')}
									/>
								</div>
							</AvatarDecoration>
						))}
					</DemoItem>
					<DemoItem label='AvatarDecoration'>
						{Object.keys(decorations).map((deco) => (
							<AvatarDecoration type={deco}>
								<div
									className={[
										'avatar',
										'demo-avatar',
										'smallest',
									]}
								>
									<img
										src={avatar(auth.avatar, 'avatar300s')}
									/>
								</div>
							</AvatarDecoration>
						))}
					</DemoItem>
				</DemoGrid>
			</section>
			<section>
				<DemoGrid>
					<DemoItem label='HeatmapDates'>
						<HeatmapDates />
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='credits'>
				<DemoGrid>
					<DemoItem label='OracleCredits'>
						<OracleCredits
							name='futaba'
							credits={{
								vocal: [
									{
										name: 'glaive',
										attributes: [],
									},
									{
										name: 'glaive',
										attributes: ['banjo'],
									},
								],
							}}
						/>
					</DemoItem>
					<DemoItem label='OracleCredits'>
						<OracleCredits name='futaba' credits={{}} />
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='summary'>
				<DemoGrid>
					<DemoItem label='SummaryBlock'>
						<ProfileSummaryBlocks>
							<ProfileSummaryBlock
								counter
								type='scrobbles'
								value={191468}
								tooltip='That is an average of something'
							/>
							<ProfileSummaryBlock
								counter
								type='artists'
								value={2025}
							/>
							<ProfileSummaryBlock
								counter
								type='loved'
								value={1446}
							/>
						</ProfileSummaryBlocks>
					</DemoItem>
					<DemoItem label='SummaryBlock (large)'>
						<ProfileSummaryBlocks large>
							<ProfileSummaryBlock
								counter
								large
								type='scrobbles'
								value={191468}
								tooltip='That is an average of something'
							/>
							<ProfileSummaryBlock
								counter
								large
								type='average'
								value={120}
							/>
							<ProfileSummaryBlock
								counter
								large
								type='artists'
								value={2025}
							/>
							<ProfileSummaryBlock
								counter
								large
								type='albums'
								value={4781}
							/>
							<ProfileSummaryBlock
								counter
								large
								type='tracks'
								value={13490}
							/>
							<ProfileSummaryBlock
								counter
								large
								type='loved'
								value={1446}
							/>
						</ProfileSummaryBlocks>
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='wordmark'>
				<DemoGrid>
					<DemoItem label='Wordmark'>
						<div className='wordmarks-here' ref={wordmarks} />
						<Select
							values={getWordmarks()}
							onChange={(val) => {
								wordmarks.current.replaceChildren(
									<Wordmark name={val} />,
								);
							}}
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='chart'>
				<DemoGrid>
					<DemoItem label='Position'>
						<PageHeaderPosition text='#30' />
						<PageHeaderPosition text='#1' />
						<PageHeaderPosition text='#2' />
						<PageHeaderPosition text='#181' />
						<PageHeaderPosition text='#150' />
						<PageHeaderPosition text='#123' />
						<PageHeaderPosition text='#65' />
						<PageHeaderPosition text='#97' />
					</DemoItem>
					<DemoItem label='PositionNumber'>
						<PositionNumber number={0} />
						<PositionNumber number={1} />
						<PositionNumber number={2} />
						<PositionNumber number={3} />
						<PositionNumber number={4} />
						<PositionNumber number={5} />
						<PositionNumber number={6} />
						<PositionNumber number={7} />
						<PositionNumber number={8} />
						<PositionNumber number={9} />
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='taste'>
				<DemoGrid>
					<DemoItem label='ProfileTaste'>
						<ProfileTaste
							tier='super'
							percentage='100%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Super'
						/>
						<ProfileTaste
							tier='very_high'
							percentage='80%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Very High'
						/>
						<ProfileTaste
							tier='high'
							percentage='65%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='High'
						/>
						<ProfileTaste
							tier='medium'
							percentage='45%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Medium'
						/>
						<ProfileTaste
							tier='low'
							percentage='25%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Low'
						/>
						<ProfileTaste
							tier='very_low'
							percentage='5%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Very Low'
						/>
					</DemoItem>
					<DemoItem label='ProfileTaste (valentine)'>
						<ProfileTaste
							tier='super'
							percentage='100%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Super'
							valentine
						/>
						<ProfileTaste
							tier='very_high'
							percentage='80%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Very High'
							valentine
						/>
						<ProfileTaste
							tier='high'
							percentage='65%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='High'
							valentine
						/>
						<ProfileTaste
							tier='medium'
							percentage='45%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Medium'
							valentine
						/>
						<ProfileTaste
							tier='low'
							percentage='25%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Low'
							valentine
						/>
						<ProfileTaste
							tier='very_low'
							percentage='5%'
							artists={['glaive', 'Tiffany Day', 'brakence']}
							formal='Very Low'
							valentine
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='event'>
				<DemoGrid>
					<DemoItem label='EventSmallCalendar'>
						<EventSmallCalendar month='Jan' day='21' />
						<EventSmallCalendar month='Feb' day='2' />
						<EventSmallCalendar month='Mar' day='7' />
						<EventSmallCalendar month='Apr' day='11' />
						<EventSmallCalendar month='May' day='13' />
						<EventSmallCalendar month='Jun' day='29' />
						<EventSmallCalendar month='Jul' day='6' />
						<EventSmallCalendar month='Aug' day='27' />
						<EventSmallCalendar month='Sep' day='28' />
						<EventSmallCalendar month='Oct' day='20' />
						<EventSmallCalendar month='Nov' day='16' />
						<EventSmallCalendar month='Dec' day='31' />
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='flip'>
				<DemoGrid>
					<DemoItem label='TextFlip'>
						<TextFlip items={[<p>hello</p>, <p>world</p>]} />
					</DemoItem>
					<DemoItem label='TextFlip'>
						<TextFlip
							items={[
								<p>hello</p>,
								<p>world</p>,
								<p>2</p>,
								<p>this is some really long text</p>,
							]}
						/>
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='inbox'>
				<DemoGrid>
					<DemoItem label='InboxButton'>
						<InboxButton notifications={24} messages={5} />
						<InboxButton notifications={0} messages={0} />
						<InboxButton notifications={0} messages={1} />
						<InboxButton notifications={1} messages={0} />
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='track'>
				<DemoGrid>
					<DemoItem label='Track'>
						<Tracklist>
							<Track
								name='Feel the Fiyaaaah (with A$AP Rocky & feat. Takeoff)'
								artist='A$AP Rocky'
								url='/music/Metro+Boomin/_/Feel+the+Fiyaaaah+(with+A$AP+Rocky+&+feat.+Takeoff)'
								art='https://lastfm-img.freetls.fastly.net/i/u/64s/1240a338ee297d49b02b8f4e608ae49c.jpg'
								active
							/>
							<Track
								name='Feel the Fiyaaaah (with A$AP Rocky & feat. Takeoff)'
								artist='A$AP Rocky'
								url='/music/Metro+Boomin/_/Feel+the+Fiyaaaah+(with+A$AP+Rocky+&+feat.+Takeoff)'
								art='https://lastfm-img.freetls.fastly.net/i/u/64s/1240a338ee297d49b02b8f4e608ae49c.jpg'
							/>
							<Track
								name='Feel the Fiyaaaah (with A$AP Rocky & feat. Takeoff)'
								artist='A$AP Rocky'
								url='/music/Metro+Boomin/_/Feel+the+Fiyaaaah+(with+A$AP+Rocky+&+feat.+Takeoff)'
							/>
						</Tracklist>
						<Tracklist>
							<Track
								name='Feel the Fiyaaaah (with A$AP Rocky & feat. Takeoff)'
								artist='A$AP Rocky'
								album='HEROES & VILLAINS'
								url='/music/Metro+Boomin/_/Feel+the+Fiyaaaah+(with+A$AP+Rocky+&+feat.+Takeoff)'
								art='https://lastfm-img.freetls.fastly.net/i/u/64s/1240a338ee297d49b02b8f4e608ae49c.jpg'
								active
							/>
							<Track
								name='Feel the Fiyaaaah (with A$AP Rocky & feat. Takeoff)'
								artist='A$AP Rocky'
								album='HEROES & VILLAINS'
								url='/music/Metro+Boomin/_/Feel+the+Fiyaaaah+(with+A$AP+Rocky+&+feat.+Takeoff)'
								art='https://lastfm-img.freetls.fastly.net/i/u/64s/1240a338ee297d49b02b8f4e608ae49c.jpg'
							/>
							<Track
								name='Feel the Fiyaaaah (with A$AP Rocky & feat. Takeoff)'
								artist='A$AP Rocky'
								album='HEROES & VILLAINS'
								url='/music/Metro+Boomin/_/Feel+the+Fiyaaaah+(with+A$AP+Rocky+&+feat.+Takeoff)'
							/>
						</Tracklist>
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='lyrics'>
				<DemoGrid>
					<DemoItem label='LyricsSnippet'>
						<LyricsSnippet lyrics={lyricSamples[0]} />
						<LyricsSnippet lyrics={lyricSamples[1]} />
						<LyricsSnippet lyrics={lyricSamples[2]} />
						<LyricsSnippet
							lyrics={`\n\n\n\n\nAsheville flight to Austin, bluebirds fly in flocks\nAnd I'm one call away if you need to talk\nAnd I understand in whatever way I can\nDon't let things you've lost define the things you have\nIt sounds strange, but you've had a hell of a time, are you feeling alright?\nAs things change, you'll start to realize it gets better with time\nI will say that she ain't the love of your life if it's only sometimes\nEither way, you've had one hell of a night, are you feeling alright?\nWarsaw to London, Warsaw from Prague\nI understand, man, I've felt it all\nThe person that you love ain't the person that they are\nThe person that you love ain't the person that they are\nWhat else can I say except some played-out cliché\nAbout how right now it's hard, but it gets better every day?\nAnd what else can I say except some played-out cliché\nAbout how right now it's hard, but it gets better if you wait? So just wait\nIt sounds strange, but you've had a hell of a time, are you feeling alright?\nAs things change, you'll start to realize it gets better with time\nI will say that she ain't the love of your life if it's only sometimes\nEither way, you've had one hell of a night, are you feeling alright?\n`}
						/>
					</DemoItem>
					<DemoItem label='LyricsSnippet (loading)'>
						<LyricsSnippetPlaceholder />
					</DemoItem>
				</DemoGrid>
			</section>
			<section id='loading'>
				<DemoGrid>
					<DemoItem label='LoadingState'>
						<LoadingState />
					</DemoItem>
				</DemoGrid>
			</section>
		</>,
	);

	textcontent.current.textContent = tl(trans.page_templates.type, {
		page: 0,
		brand: 1,
	});

	textcontent.current.after(html.node`
		${tl(trans.page_templates.type, {
			page: 0,
			brand: 1,
		})}
	`);

	return;

	render(
		page.structure.main,
		html`
			<section class="flexy">
				<h2>Buttons</h2>
				<div class="flexy h">
					<button class="btn">Button</button>
					<button class="btn primary">Button</button>
					<button class="btn" disabled>Button</button>
					<button class="btn primary" disabled>Button</button>
				</div>
				<div class="flexy h">
					<button class="btn danger-subtle">Button</button>
					<button class="btn primary danger">Button</button>
					<button class="btn danger-subtle" disabled>Button</button>
					<button class="btn primary danger" disabled>Button</button>
				</div>
				<div class="flexy h">${click_indicator()}</div>
			</section>
			<section class="flexy">
				<h2>Settings</h2>
				<div class="setting-group">
					${setting({ id: 'solarium' })} ${setting({ id: 'gloss' })}
					${setting({ id: 'expand_tracks' })}
					${setting({ id: 'romanise_jp' })}
					${setting({
						id: 'navigation_items',
						list: page.state.quick_access_items,
					})}
				</div>
				<div
					class="tippy-box"
					data-theme="context-menu"
					data-state="visible"
				>
					<div class="tippy-content">
						${setting({ id: 'solarium', in_menu: true })}
						${setting({ id: 'romanise_jp', in_menu: true })}
						${setting({ id: 'expand_tracks', in_menu: true })}
					</div>
				</div>
			</section>
			<section class="flexy">
				<h2>Notifications</h2>
				<div class="flexy h">
					<button
						class="btn continue"
						onclick=${() =>
							notify({
								id: 'test',
								title: 'testing!',
								body: 'haaaiaiii test bodyyy.......',
							})}
					>
						Deliver notification
					</button>
					<button
						class="btn continue"
						onclick=${() =>
							notify({
								id: 'test',
								title: 'testing!',
								body: 'haaaiaiii test bodyyy.......',
								persist: true,
							})}
					>
						Deliver persistent notification
					</button>
					<button
						class="btn continue"
						onclick=${() => {
							const notification = notify({
								id: 'async',
								title: 'progress',
								body: 'downloading...',
								progress: true,
							});

							download_with_progress(
								`https://lastfm.freetls.fastly.net/i/u/ar0/6644c67eaa3669676252d3190f9b019f.jpg?a=${Math.random()}`,
								(percent) => {
									notification.set_body(
										`downloading... ${percent}%`,
									);
									notification.set(percent);
								},
							).then(async (blob) => {
								const text = await blob.text();

								notification.set_body('download complete');
								notification.set(100);

								console.info(text);
							});
						}}
					>
						Deliver async progress notification
					</button>
				</div>
			</section>
			<section class="flexy">
				<h2>Status alerts</h2>
				<button
					class="btn continue"
					onclick=${() =>
						status({
							title: 'test alert',
							body: 'haiaiai nothing to worry about >_<',
						})}
				>
					Deliver status alert
				</button>
			</section>
			<section class="flexy">
				<h2>Modals</h2>
				<button class="btn continue" onclick=${() => dialog_loop()}>
					Open dialog loop
				</button>
			</section>
			<section class="flexy">
				<h2>Markdown (with bio settings)</h2>
				${markdown_field((val) => {
					render(md_body, markdown(val, md_options));
				}, md_options)}
				<div class="sep" />
				<div class="markdown-body" ref=${(el) => (md_body = el)} />
			</section>
			<section class="flexy">
				<h2>Markdown (with defaults)</h2>
				${markdown_field((val) => {
					render(md_body_default, markdown(val));
				})}
				<div class="sep" />
				<div
					class="markdown-body"
					ref=${(el) => (md_body_default = el)}
				/>
			</section>
			<section class="flexy">
				<h2>Graph colours</h2>
				<div style="display: flex; flex-wrap: wrap; gap: 8px">
					${Array.from({ length: 13 }, (_, i) => {
						return html.node`
                            <div style="display: flex; flex-direction: column; gap: 10px">
                                <div style="width: 40px; height: 40px; background-color: var(--graph-colour-${i})" />
                                <div style="width: 40px; height: 3px; background-color: var(--graph-colour-${i})" />
                            </div>
                        `;
					})}
				</div>
			</section>
			<section class="flexy">
				<div class="inner-preview pad">
					<div class="bars" ref=${(el) => (bars = el)}>
						${() => {
							const max = 100_000;

							for (let value = 0; value <= max; value += 200) {
								bars.appendChild(chartlist_bar(value, max));
							}
						}}
					</div>
				</div>
			</section>
			<section class="flexy">
				<h2>Colour conversions</h2>
				<div class="colour-list">
					${colours.map((colour) => {
						const hsl = rgb_to_oklch(
							colour[0],
							colour[1],
							colour[2],
						);

						hsl.s = clamp_sat((hsl.s / 100) * 3);

						const hue = {
							h: hsl.h,
							s: hsl.s,
							l: clamp_lit(hsl.s, hsl.l / 100 + 0.35),
						};

						return html.node`
                                <div class="colour-list-item">
                                    <div class="colour-tile colourful" style="background: rgb(${
										colour[0]
									}, ${colour[1]}, ${colour[2]})" />
                                    <div class="colour-text">rgb(${
										colour[0]
									}, ${colour[1]}, ${colour[2]})</div>
                                    <div class="bleh-icon" data-type="arrow-right" style="--icon: var(--mask)" />
                                    <div class="colour-tile colourful" style="--hue-over: ${hue.h}; --sat-over: ${hue.s}; --lit-over: ${hue.l}" />
                                    <div class="colour-text">hue ${hue.h}, sat ${hue.s}, lit ${hue.l}</div>
                                </div>
                            `;
					})}
				</div>
			</section>
			<section class="flexy">
				<h2>Badges</h2>
				<div class="button-group">
					${
						sponsor_list.version
							? Object.entries(sponsor_list.users).map(
									([user, contents]) => {
										const badges = load_badges(user);

										return html.node`
                            ${badges.map((badge) => {
								if (badge.type == 'sponsor' && !badge.icon)
									return html.node``;

								return create_badge(badge, false, true);
							})}
                        `;
									},
								)
							: ''
					}
				</div>
				<div class="button-group">
					${
						sponsor_list.version
							? Object.entries(sponsor_list.users).map(
									([user, contents]) => {
										const badges = load_badges(user);

										return html.node`
                            ${badges.map((badge) => {
								if (badge.type == 'sponsor' && !badge.icon)
									return html.node``;

								return create_badge(badge, false, true, true);
							})}
                        `;
									},
								)
							: ''
					}
				</div>
			</section>
			<section class="flexy">
				<h2>Brand</h2>
				<div class="brand-container-demo">
					<div class="brand-demo" />
				</div>
				<div class="brand-container-demo">
					<div class="brand-demo brand-demo-mask" />
				</div>
				<div class="brand-container-demo empty">
					<div class="brand-demo" />
					<div class="brand-demo brand-demo-small" />
				</div>
			</section>
			<section class="flexy">
				<h2>Links</h2>
				<div
					class="markdown-body"
					ref=${(el) => (md_body_links = el)}
				/>
			</section>
		`,
	);
}

interface BrandDemoProps {
	small?: boolean;
	mask?: boolean;
}

function BrandDemo({ small, mask }: BrandDemoProps) {
	const inner = createRef();

	const elem = (
		<div className={['brand-demo', small && 'brand-demo-small']}>
			<div
				className={['brand-inner', mask && 'brand-demo-mask']}
				ref={inner}
			/>
		</div>
	);

	function update() {
		elem.setAttribute('data-season', useSeasons.get().current?.id || '');
		inner.current.setAttribute(
			'data-season',
			useSeasons.get().current?.id || '',
		);
	}

	update();
	useSeasons.on(update);

	return elem;
}

function dialog_loop() {
	const num = Math.random();

	dialog({
		id: `loop_${num}`,
		title: num,
		body: html.node`
            <button onclick=${() => dialog_loop()}>Open a new dialog</button>
        `,
	});
}

function DemoGrid({ children }: { children: ReactNode }) {
	return <div className='demo-grid'>{children}</div>;
}

function DemoItem({ children, label }: { children: ReactNode; label: string }) {
	return (
		<div className='demo-item-wrap'>
			<h4 className='demo-label'>{label}</h4>
			<div className='demo-item'>{children}</div>
		</div>
	);
}

function getWordmarks() {
	const list = validWordmarks;
	const new_list: SelectOption[] = [];

	Object.keys(list).forEach((val) => {
		new_list.push({
			value: val,
			text: val,
		});
	});

	return new_list;
}
