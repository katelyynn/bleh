export function onIdle(callback: () => void) {
	if (typeof requestIdleCallback == 'function') {
		return requestIdleCallback(callback);
	}

	return setTimeout(callback, 100);
}
