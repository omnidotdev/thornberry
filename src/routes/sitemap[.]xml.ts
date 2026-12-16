import { createSitemapHandler } from "@omnidotdev/providers/seo";
import { createFileRoute } from "@tanstack/react-router";

import app from "@/lib/config/app.config";
import source from "@/lib/source";

/**
 * `/sitemap.xml`: the home page and every docs page in the content source, so
 * a new page is listed the moment it is published. Named in `robots.txt`
 */
const sitemap = createSitemapHandler({
  origin: app.productionUrl,
  paths: [
    ...new Set(["/", ...source.getPages().map((page) => page.url)]),
  ].sort(),
});

export const Route = createFileRoute("/sitemap.xml")({
  server: { handlers: { GET: ({ request }) => sitemap(request) } },
});
