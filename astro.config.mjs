// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { rehypeIpcc } from "./src/plugins/rehype-ipcc.ts";

// Absolute URLs (canonical, og:image, sitemap) follow the host the site is built for:
// an explicit SITE_URL, else the Vercel production domain, else this deployment's own URL.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const site = process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:4321");

export default defineConfig({
  site,
  // "/" on Vercel and LAMP hosting; "/<repository>" on GitHub Pages (see .github/workflows/pages.yml).
  base: process.env.BASE_PATH ?? "/",
  output: "static",
  trailingSlash: "always",
  build: {
    // Small pages: inline the stylesheet so the first paint needs no extra request.
    inlineStylesheets: "always",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/og/"),
    }),
  ],
  markdown: {
    // The unified processor, because the chapter reading aids are a rehype plugin.
    // smartypants off: statements are verbatim, quotes and dashes stay as IPCC wrote them.
    processor: unified({ rehypePlugins: [rehypeIpcc], smartypants: false }),
  },
  devToolbar: { enabled: false },
});
