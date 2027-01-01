import { SITEMAP_ENTRIES } from "../lib/seo.js";

export const dynamic = "force-static";

// Indexable public pages and guides only, with fixed lastModified dates
// from the SEO registry (lib/seo.js). Auth, dashboard, settings, admin,
// display and API routes are never listed here.
export default function sitemap() {
  return SITEMAP_ENTRIES;
}
