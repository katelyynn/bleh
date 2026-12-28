import { page } from '@/build/page';

export function onBodyInput(e: KeyboardEvent) {
	if (page.state.newsOpen) {
		if (e.code == 'ArrowLeft') {
			e.preventDefault();
			page.state.newsPrev();
		} else if (e.code == 'ArrowRight') {
			e.preventDefault();
			page.state.newsNext();
		}
	}
}
