import { icons as solid } from '@iconify-json/fa6-solid';
import { icons as brands } from '@iconify-json/fa6-brands';
import { getIconData, iconToSVG, iconToHTML } from '@iconify/utils';

/**
 * Render a Font Awesome 6 icon (the names Mintlify used, e.g. `rocket`,
 * `github`) to an inline SVG string. Throws on an unknown name so a typo fails
 * the build instead of shipping a card with a silently missing icon.
 */
export function faIcon(name: string): string {
	const data = getIconData(solid, name) ?? getIconData(brands, name);
	if (!data) throw new Error(`Unknown Font Awesome icon "${name}" (checked fa6-solid and fa6-brands)`);
	const { attributes, body } = iconToSVG(data, { height: '1em' });
	return iconToHTML(body, { ...attributes, 'aria-hidden': 'true', fill: 'currentColor' });
}
