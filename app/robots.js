import { SITE_URL } from "../lib/seo.js";

export const dynamic = "force-static";

// Signed-in, admin and API routes are disallowed. Forgot/reset password are
// deliberately crawlable so their noindex meta tag can be seen and honoured
// (a disallowed page's noindex is never read).
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard", "/settings", "/admin"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
