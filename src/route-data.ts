import { getCollection } from 'astro:content';
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

const LOCALES = { 'zh-Hant': 'zh-TW', 'zh-CN': 'zh-CN' } as const;

const ids = new Set((await getCollection('docs')).map(({ id }) => id));

/**
 * Pages without a translation (all of developers/) also exist under /zh-Hant/ and /zh-CN/ with
 * the same English text. Starlight makes each copy its own canonical and lists it as a zh-*
 * alternate, so Google reports "Duplicate, Google chose different canonical than user". Point
 * the copies' canonical at the English page and advertise only translations that exist.
 */
export const onRequest = defineRouteMiddleware(({ locals, site }) => {
	const route = locals.starlightRoute;
	// The logo links to the locale root, which redirects to the introduction. Skip the hop.
	route.siteTitleHref = `/${route.locale ? `${route.locale}/` : ''}introduction/`;

	const englishId = route.isFallback ? route.entry.id : route.id.replace(/^zh-(Hant|CN)\//, '');
	const untranslated = new Set<unknown>(
		Object.entries(LOCALES)
			.filter(([locale]) => !ids.has(`${locale}/${englishId}`))
			.map(([, lang]) => lang),
	);
	if (untranslated.size === 0) return;

	const englishUrl = new URL(`/${englishId}/`, site).href;
	route.head = route.head
		.filter(({ tag, attrs }) => !(tag === 'link' && attrs?.rel === 'alternate' && untranslated.has(attrs.hreflang)))
		.map((item) => {
			if (!route.isFallback) return item;
			if (item.tag === 'link' && item.attrs?.rel === 'canonical') {
				return { ...item, attrs: { ...item.attrs, href: englishUrl } };
			}
			if (item.tag === 'meta' && item.attrs?.property === 'og:url') {
				return { ...item, attrs: { ...item.attrs, content: englishUrl } };
			}
			return item;
		});
});
