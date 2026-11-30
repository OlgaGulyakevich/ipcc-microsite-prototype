// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { rehypeIpcc } from "./src/plugins/rehype-ipcc.ts";

const site = process.env.SITE_URL ?? "https://ipcc-microsite-prototype.vercel.app";

export default defineConfig({
  site,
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
