// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// The site is served from the custom domain via GitHub Pages.
export default defineConfig({
  site: "https://trail-club.jp",
  base: "/",
  trailingSlash: "ignore",
  // sitemap-index.xml and sitemap-0.xml; public/robots.txt points to them. The 404 page is left out.
  integrations: [sitemap()],
});
