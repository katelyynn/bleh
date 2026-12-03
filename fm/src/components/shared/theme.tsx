import { useSettings } from "@/page";
import { BlehElement } from "@/types/generic";

export function colourful(elem: BlehElement) {
	function update() {
		elem.setAttribute('data-theme', useSettings.get('theme') as string);
	}

	update();
	useSettings.on('theme', update);
}
