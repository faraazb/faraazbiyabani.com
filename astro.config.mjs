import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";
import icon from "astro-icon";
import { codeBlocks } from "./src/utils/shiki-code-blocks";

// https://astro.build/config
export default defineConfig({
  fonts: [
    {
      name: "Inter",
      cssVariable: "--font-inter",
      provider: fontProviders.fontsource(),
      // Specify weights that are actually used
      // weights: [400, 500, 600, 700],
      // Specify styles that are actually used
      // styles: ["normal"],
      // Download only font files for characters used on the page
      // subsets: ["latin", "cyrillic"],
    },
  ],
  integrations: [sitemap(), icon(), mdx()],
  site: "https://faraazbiyabani.com",
  markdown: {
    // Code blocks: Shiki at build time; colours as CSS variables so the
    // .light/.dark theme class picks them (see styles/code-blocks.css).
    shikiConfig: {
      themes: { light: "rose-pine-dawn", dark: "poimandres" },
      defaultColor: false,
      // Languages only reached through ```diff lang="…" (not a fence language).
      langs: ["toml"],
      transformers: [codeBlocks()],
    },
  },
  // ClientRouter used to prefetch links; keep that without the router.
  prefetch: {
    prefetchAll: true,
  },
});
