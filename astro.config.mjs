// @ts-check
import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import starlight from '@astrojs/starlight';
import starlightLlmsTxt from 'starlight-llms-txt';

/**
 * Localized labels for a sidebar group, keyed by each locale's `lang`.
 * @param {string} zhTW
 * @param {string} zhCN
 */
const t = (zhTW, zhCN) => ({ 'zh-TW': zhTW, 'zh-CN': zhCN });

/**
 * True for a Chinese URL with no translated file: Starlight serves the English text there, so
 * the sitemap leaves it out (src/route-data.ts points its canonical at the English page).
 * @param {string} url
 */
const isUntranslated = (url) => {
	const path = decodeURI(new URL(url).pathname).replace(/^\/|\/$/g, '');
	if (!/^zh-(Hant|CN)\//.test(path)) return false;
	return !['.mdx', '.md', '/index.mdx', '/index.md'].some((ext) =>
		existsSync(new URL(`./src/content/docs/${path}${ext}`, import.meta.url)),
	);
};

export default defineConfig({
	site: 'https://docs.echophrase.com',
	redirects: {
		// Mintlify served the first page at each locale root; Starlight has no page there.
		// In production nginx answers these with real 301s first (see nginx.conf).
		'/': '/introduction/',
		'/zh-Hant': '/zh-Hant/introduction/',
		'/zh-CN': '/zh-CN/introduction/',
		// /mcp was the MCP page's URL before it moved to /mcp-server.
		'/mcp': '/mcp-server/',
		'/zh-Hant/mcp': '/zh-Hant/mcp-server/',
		'/zh-CN/mcp': '/zh-CN/mcp-server/',
		// Removed feature (ADR 0028). App versions up to v1.5.1 still link here.
		'/features/custom-models': '/config/models/',
		'/zh-Hant/features/custom-models': '/zh-Hant/config/models/',
		'/zh-CN/features/custom-models': '/zh-CN/config/models/',
	},
	integrations: [
		// Replaces the sitemap Starlight adds by itself, only to add the filter.
		sitemap({
			filter: (page) => !isUntranslated(page),
			i18n: { defaultLocale: 'root', locales: { root: 'en', 'zh-Hant': 'zh-TW', 'zh-CN': 'zh-CN' } },
		}),
		starlight({
			title: 'Echophrase',
			description:
				'Free, open-source, privacy-first AI dictation for Windows and macOS. Speech-to-text runs 100% locally - audio never leaves your machine. CLI + MCP for AI agents.',
			logo: {
				dark: './src/assets/echophrase-logo.svg',
				light: './src/assets/echophrase-logo-light.svg',
				replacesTitle: true,
			},
			favicon: '/favicon.svg',
			// Same social banner as echophrase.com, so shared docs links get a preview card.
			head: [
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://docs.echophrase.com/og-image.png' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: 'https://docs.echophrase.com/og-image.png' } },
			],
			// Canonical and hreflang tags for pages without a Chinese translation.
			routeMiddleware: './src/route-data.ts',
			// Preloads the search index while the page is idle.
			components: { Search: './src/components/Search.astro' },
			customCss: ['./src/styles/custom.css'],
			// /llms.txt, /llms-full.txt, /llms-small.txt (Mintlify generated these; echophrase.com/llms.txt links them).
			plugins: [starlightLlmsTxt()],
			editLink: { baseUrl: 'https://github.com/Imperium42/echophrase-docs/edit/main/' },
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Imperium42/echophrase' },
				{ icon: 'discord', label: 'Discord', href: 'https://discord.com/invite/Er6NUcx' },
				{ icon: 'blueSky', label: 'Bluesky', href: 'https://i42.games/bsky' },
				{ icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/imperium42' },
			],
			defaultLocale: 'root',
			locales: {
				root: { label: 'English', lang: 'en' },
				// Traditional Chinese targets Taiwan, hence zh-TW (Mintlify forced a CN flag here).
				'zh-Hant': { label: '中文（台灣）', lang: 'zh-TW' },
				'zh-CN': { label: '简体中文', lang: 'zh-CN' },
			},
			sidebar: [
				{
					label: 'Getting Started',
					translations: t('開始使用', '开始使用'),
					items: ['introduction', 'quickstart', 'download', 'requirements', 'benchmarks'],
				},
				{
					label: 'Features',
					translations: t('功能', '功能'),
					items: [
						'features/transcription',
						'features/hotkeys',
						'features/modes',
						'features/offline',
					],
				},
				{
					label: 'Privacy',
					translations: t('隱私', '隐私'),
					items: ['privacy', 'privacy/telemetry'],
				},
				{
					label: 'CLI & MCP',
					translations: t('CLI 與 MCP', 'CLI 与 MCP'),
					items: ['cli', 'mcp-server', 'security'],
				},
				{
					label: 'Configuration',
					translations: t('設定', '配置'),
					items: [
						'config/settings',
						{
							label: 'Models',
							translations: t('模型', '模型'),
							items: [
								'config/models',
								'config/models/parakeet',
								'config/models/parakeet-lite',
								'config/models/qwen3-asr',
								'config/models/cohere-nano',
								'config/models/t5-mini-grammar',
							],
						},
						'config/gpu',
					],
				},
				{
					label: 'Troubleshooting',
					translations: t('疑難排解', '疑难解答'),
					items: [
						'troubleshooting/common-issues',
						'troubleshooting/permissions',
						'troubleshooting/gpu',
						'troubleshooting/audio',
					],
				},
				{
					// English-only: the Chinese locales show the English pages with a fallback notice.
					label: 'Developers',
					translations: t('開發者', '开发者'),
					collapsed: true,
					items: [
						{
							label: 'Contributing',
							translations: t('參與貢獻', '参与贡献'),
							items: ['developers/contributing', 'developers/building', 'developers/testing'],
						},
						{
							label: 'Architecture',
							translations: t('架構', '架构'),
							items: [
								'developers/architecture/overview',
								'developers/architecture/audio-pipeline',
								'developers/architecture/gpu-and-models',
								'developers/architecture/cli-and-mcp',
							],
						},
						{
							label: 'Deep dives',
							translations: t('深入探討', '深入探讨'),
							items: [
								'developers/deep-dives/macos-dictation-key',
								'developers/deep-dives/windows-tray-icon',
								'developers/deep-dives/silero-vad-v5',
								'developers/deep-dives/model-load-baselines',
								'developers/deep-dives/accelerated-variants',
								'developers/deep-dives/audio-normalization',
							],
						},
						{
							label: 'Decisions',
							translations: t('架構決策', '架构决策'),
							items: [
								'developers/decisions',
								'developers/decisions/0001-no-cuda',
								'developers/decisions/0002-ort-load-dynamic',
								'developers/decisions/0003-force-exit-on-windows',
								'developers/decisions/0004-tray-icon-fork',
								'developers/decisions/0005-in-memory-capture',
								'developers/decisions/0006-open-source',
								'developers/decisions/0007-cli-binary-name',
								'developers/decisions/0008-tauri-2-13-rust-1-94',
								'developers/decisions/0009-tauri-not-electron',
								'developers/decisions/0010-parakeet-default-whisper-off',
								'developers/decisions/0011-qwen3-asr-multilingual',
								'developers/decisions/0012-chunk-long-audio',
								'developers/decisions/0013-idle-unload-opt-in',
								'developers/decisions/0014-linux-build-from-source',
								'developers/decisions/0015-restore-clipboard-opt-in',
								'developers/decisions/0016-no-mac-app-store',
								'developers/decisions/0017-no-streaming-transcription',
								'developers/decisions/0018-directml-fixed-shape',
								'developers/decisions/0019-no-beta-tags',
								'developers/decisions/0020-linux-open-mic-default',
								'developers/decisions/0021-cohere-nano-cpu-decoder',
								'developers/decisions/0022-model-crash-guard',
								'developers/decisions/0023-one-spoken-languages-list',
								'developers/decisions/0024-macos-hardened-runtime-signed-only',
								'developers/decisions/0025-no-download-without-consent',
								'developers/decisions/0026-core-ml-macos-14',
								'developers/decisions/0027-recording-cap-over-3-minutes',
							],
						},
					],
				},
			],
		}),
	],
});
