import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

/**
 * Keep the path's original case as the page id. Astro's default slugifier
 * lowercases it, which would move every `/zh-Hant/...` and `/zh-CN/...` page
 * to a new URL and break links from the app, website and search engines.
 */
const preserveCaseId = ({ entry }: { entry: string }) =>
	entry.replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '') || 'index';

export const collections = {
	docs: defineCollection({ loader: docsLoader({ generateId: preserveCaseId }), schema: docsSchema() }),
};
