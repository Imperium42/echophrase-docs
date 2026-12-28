# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **Current date context:** It's 2026. When searching for packages, docs, or solutions, search 2025/2026 (never earlier).

## What This Is

[Starlight](https://starlight.astro.build) (Astro) documentation site for
[Echophrase](https://github.com/Imperium42/echophrase), a privacy-first desktop speech-to-text
application, published at https://docs.echophrase.com. This is a git submodule of the
echophrase-mono monorepo. Migrated from Mintlify in 2026-12.

## Deployment

**Coolify** builds the `Dockerfile` (Starlight static build, served by nginx via `nginx.conf`)
on the Coolify host. Coolify-host rules (SSH logging, env diff before deploy) live in
`../../coolify/CLAUDE.md` - read it before touching the server.

Live since 2026-12-21: Coolify app `echophrase-docs` (`mscaqzwrwyb6uxx2i4i9vgvs`) builds `main`.
`docs.echophrase.com` is a **proxied** Cloudflare A record to the Coolify host; TLS is the zone's
Origin CA cert at the origin (Full strict), not Let's Encrypt. Keep it proxied: the zone sends HSTS
with includeSubDomains, so a grey-cloud record would be a hard browser error. Cloudflare caches
pages for 5 min at the edge and 60s in browsers, so a deploy can take a few minutes to show. Pagefind's
content-hashed files are cached for 30 days at the edge. Rollback DNS details are in
`../../cloudflare/cloudflare-change-log.md`.

## Development Commands

```bash
bun install
bun run dev        # http://localhost:3050
bun run build      # static site -> dist/ (fails on unknown card icons and broken content)
bun run preview    # serve dist/ on :3050
bun run check      # astro check (types + content schema)

# Production image, as Coolify builds it
docker build -t echophrase-docs . && docker run --rm -p 3051:80 echophrase-docs
```

## Structure

| Path | Purpose |
|------|---------|
| `astro.config.mjs` | Site config: sidebar, locales, redirects, socials, plugins |
| `src/content/docs/` | All pages (`.mdx`). The path is the URL: `config/gpu.mdx` -> `/config/gpu/` |
| `src/content/docs/zh-Hant/`, `zh-CN/` | Chinese translations, same relative paths as English |
| `src/content.config.ts` | Docs collection. `generateId` keeps path case so `/zh-Hant/...` URLs stay mixed-case |
| `src/components/Card*.astro` | Mintlify-style `<Card>` / `<CardGroup>` (Font Awesome icons, optional `href`) |
| `src/components/Search.astro` | Starlight's search plus an idle-time preload of the Pagefind index |
| `src/pages/[...slug].md.ts` | Serves each page's Markdown at `<page>.md` (e.g. `/cli.md`) for AI agents |
| `src/route-data.ts` | Points untranslated Chinese pages' canonical at the English page, drops their hreflang |
| `src/styles/custom.css` | Brand colours and card styles |
| `public/` | Static files served at the root: favicon, `robots.txt`, `og-image.png` (social card, same as echophrase.com) |

`starlight-llms-txt` generates `/llms.txt`, `/llms-full.txt` and `/llms-small.txt`;
`src/middleware.ts` appends a list of every English page's `.md` URL to `/llms.txt`;
`echophrase.com/llms.txt` links to them and to the `.md` pages. Don't remove either.

## Writing Content

- **Callouts:** `:::note`, `:::tip`, `:::caution`, `:::danger` blocks. Inside JSX (a card,
  a `<details>`), use `<Aside type="note">` from `@astrojs/starlight/components` instead.
- **Steps:** `<Steps>` (from `@astrojs/starlight/components`) wrapping a numbered list.
- **Collapsibles:** plain `<details><summary>Title</summary> ... </details>`, with a blank
  line after `</summary>` so the body parses as Markdown.
- **Cards:** `import Card from '~/components/Card.astro'` and `CardGroup`. `icon` is a
  **free** Font Awesome 6 name (solid or brands, e.g. `rocket`, `github`). Pro-only and
  FA5 names (`shield-check`, `beer`) fail the build on purpose.
- **No body `# H1`.** Starlight renders the frontmatter `title` as the H1. For a longer page
  heading than the sidebar label, set `title` to the heading and `sidebar.label` to the label.
- Internal links are root-relative without extension, **with a trailing slash**: `[GPU](/config/gpu/)`,
  `/zh-Hant/config/gpu/#anchor`. Without the slash nginx answers with a 301, which Search Console reports.

## Adding New Pages

1. Create the `.mdx` file with frontmatter (`title`, `description`).
2. Add its slug to the `sidebar` in `astro.config.mjs` (one entry covers all locales).
3. Create the `zh-Hant/` and `zh-CN/` twins (same relative path). A missing twin falls back to
   the English page with a "not translated" notice. The `developers/` pages are English-only
   on purpose.
4. `bun run build` must pass. It catches bad frontmatter and unknown icons, not dead links;
   check new links by hand or with a link checker against `dist/`.
