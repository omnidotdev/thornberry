import defaultOgImage from "@/assets/og/og.png?url";
import { app } from "@/lib/config";

interface Params {
  /** Page-specific title. Suffixed with the app name. */
  title?: string;
  /** Page-specific description. Falls back to the app description. */
  description?: string;
  /** Absolute OpenGraph/Twitter image URL. Falls back to the default OG image. */
  image?: string;
  /** Comma-separated keywords. */
  keywords?: string;
  /** Canonical URL for the page. Falls back to the production URL. */
  url?: string;
}

/**
 * Default share image, imported so Vite fingerprints its URL
 * (`/assets/og-<hash>.png`). Link previews cache an image by URL for days, so
 * a changed image must get a new URL, and the hash does that automatically.
 * The unversioned `public/og.png` copy keeps serving links already shared
 */
const DEFAULT_OG_IMAGE = new URL(defaultOgImage, app.productionUrl).toString();

/**
 * Create social/SEO meta tags (title, description, OpenGraph, Twitter card).
 * Mirrors the omni template pattern so link previews render consistently across the fleet.
 */
const createMetaTags = ({
  title: _title,
  description: _description,
  url: _url,
  image,
  keywords,
}: Params = {}) => {
  const title = _title ? `${_title} | ${app.name}` : app.name,
    description = _description ?? app.description,
    url = _url ?? app.productionUrl,
    ogImage = image ?? DEFAULT_OG_IMAGE;

  return [
    { title },
    { name: "description", content: description },
    ...(keywords ? [{ name: "keywords", content: keywords }] : []),
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:creator", content: "@omnidotdev" },
    { name: "twitter:url", content: url },
    { name: "twitter:image", content: ogImage },
    { name: "twitter:card", content: "summary_large_image" },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: ogImage },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
  ];
};

export default createMetaTags;
