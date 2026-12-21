import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * Serve every page's Markdown source at `<page>.md` (e.g. /cli.md), as
 * Mintlify did. echophrase.com/llms.txt links to these for AI agents.
 * The MDX import header is dropped; the rest is returned as written.
 */
export const getStaticPaths = (async () => {
	const docs = await getCollection('docs');
	return docs.filter((doc) => doc.id !== 'index').map((doc) => ({ params: { slug: doc.id }, props: { doc } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ doc: CollectionEntry<'docs'> }> = ({ props: { doc } }) => {
	const body = (doc.body ?? '')
		// Only the MDX import header: a later line that starts with "import" (prose, code) is content.
		.replace(/^(?:import .+\n|\s*\n)+/, '')
		// Images under src/assets are fingerprinted at build; point agents at the stable public copy.
		.replace(/\((?:\.\.\/)+assets\/og-banner\.png\)/g, '(https://docs.echophrase.com/og-image.png)');
	const text = `# ${doc.data.title}\n\n${doc.data.description ? `> ${doc.data.description}\n\n` : ''}${body}`;
	return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
