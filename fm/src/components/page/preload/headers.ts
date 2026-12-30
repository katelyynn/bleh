export function createPreloadHeaders(headers = {}) {
	let result = '';

	if (headers.contentType) {
		result += `Content-Type: ${headers.contentType}\r\n`;
	}

	if (headers.pjaxVersion) {
		result += `X-PJAX-Version: ${headers.pjaxVersion}\r\n`;
	}

	return result;
}
