import { getCollection } from 'astro:content';
import { defineMiddleware } from 'astro:middleware';

/**
 * Append a list of every English page's Markdown URL to the plugin-generated /llms.txt, so an
 * agent can fetch the one page it needs instead of all of llms-full.txt. starlight-llms-txt
 * only links the bundles and has no option for this.
 */
export const onRequest = defineMiddleware(async ({ url, site }, next) => {
	const response = await next();
	if (url.pathname !== '/llms.txt' || !response.ok) return response;

	const docs = await getCollection('docs', ({ id }) => id !== 'index' && !/^zh-(Hant|CN)(\/|$)/.test(id));
	const section = (heading: string, developer: boolean) => {
		const links = docs
			.filter(({ id }) => id.startsWith('developers/') === developer)
			.toSorted((a, b) => a.id.localeCompare(b.id, 'en'))
			.map(({ id, data }) => {
				const link = `- [${data.title}](${new URL(`/${id}.md`, site)})`;
				return data.description ? `${link}: ${data.description}` : link;
			});
		return `## ${heading}\n\n${links.join('\n')}\n`;
	};

	const text = [(await response.text()).trimEnd(), section('Pages', false), section('Developer pages', true)].join('\n\n');
	return new Response(text, { headers: response.headers });
});
