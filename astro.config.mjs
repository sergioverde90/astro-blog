// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { satteriKatex } from 'satteri-katex';
import { satteriSlug } from 'satteri-slug';
import { satteriAutolinkHeadings } from 'satteri-autolink-headings';
import { transformerNotationFocus } from '@shikijs/transformers'

// https://astro.build/config
export default defineConfig({
	site: 'https://blog.ssvv.dev',
	integrations: [mdx(), sitemap()],
	// Keep Astro 5 whitespace behaviour; the v7 default ('jsx') glues inline elements together.
	compressHTML: true,
	markdown: {
		processor: satteri({
			features: {
				// Single-$ inline math ($x$), matching the old remark-math default.
				math: { singleDollarTextMath: true },
			},
			// KaTeX must run at the MDAST stage: Astro's highlighter runs before HAST
			// plugins and would claim display math as a plaintext code block.
			mdastPlugins: [satteriKatex()],
			// satteriSlug must come first: Astro adds heading ids after user plugins,
			// so without it the autolinker sees headings without ids and skips them.
			hastPlugins: [
				satteriSlug(),
				satteriAutolinkHeadings({
					behavior: 'prepend',
					content: {
						type: 'text',
						value: '# ',
					},
					headingProperties: {
						className: ['anchor'],
					},
					properties: {
						className: ['anchor-link'],
					}
				})
			],
		}),
		shikiConfig: {
			themes: { light: "material-theme", dark: "night-owl" },
			wrap: true,
			transformers: [
				transformerNotationFocus()
			]
		},
	},
});