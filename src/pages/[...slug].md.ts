import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * Serve every page's Markdown source at `<page>.md` (e.g. /cli.md), as
 * Mintlify did. echophrase.com/llms.txt links to these for AI agents.
 * MDX import lines are dropped; the rest is returned as written.
 */
export const getStaticPaths = (async () => {
	const docs = await getCollection('docs');
	return docs.filter((doc) => doc.id !== 'index').map((doc) => ({ params: { slug: doc.id }, props: { doc } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ doc: CollectionEntry<'docs'> }> = ({ props: { doc } }) => {
	const body = (doc.body ?? '').replace(/^import .+\n/gm, '').replace(/^\n+/, '');
	const text = `# ${doc.data.title}\n\n${doc.data.description ? `> ${doc.data.description}\n\n` : ''}${body}`;
	return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
