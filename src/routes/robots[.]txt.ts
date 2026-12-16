import { createRobotsHandler } from "@omnidotdev/providers/seo";
import { createFileRoute } from "@tanstack/react-router";

import app from "@/lib/config/app.config";

/**
 * `/robots.txt`: every docs page is open to search, found through the
 * sitemap on the same host
 */
const robots = createRobotsHandler({
  comments: [app.name],
  disallow: ["/api/"],
  sitemaps: ["/sitemap.xml"],
});

export const Route = createFileRoute("/robots.txt")({
  server: { handlers: { GET: robots } },
});
