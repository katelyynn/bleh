import { ClassNames, className as normalise } from 'jsx-dom';

export function cl(className: ClassNames) {
	return normalise(className);
}
