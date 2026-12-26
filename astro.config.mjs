// @ts-check

import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { satteriAutolinkHeadings } from "satteri-autolink-headings";
import { satteriSlug } from "satteri-slug";

// https://astro.build/config
export default defineConfig({
	site: "https://svgforge.github.io",
	image: {
		layout: "constrained",
		responsiveStyles: true,
		breakpoints: [480, 640, 768],
		service: {
			entrypoint: "./src/lib/avif-image-service.ts",
		},
	},
	integrations: [sitemap()],
	markdown: {
		shikiConfig: {
			theme: "github-dark",
		},
		processor: satteri({
			// satteriSlug must run first: Astro's own heading ids are assigned
			// after user plugins, and the autolink plugin skips headings without id.
			hastPlugins: [
				satteriSlug(),
				satteriAutolinkHeadings({
					behavior: "wrap",
					test: ["h2", "h3"],
					content: {
						type: "element",
						tagName: "span",
						properties: { className: ["anchor-hash"], ariaHidden: "true" },
						children: [{ type: "text", value: "#" }],
					},
					properties: { class: "anchor-link" },
				}),
			],
		}),
	},
});
