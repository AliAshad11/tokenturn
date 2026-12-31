export const dynamic = "force-static";
export default function robots() {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/settings", "/api/"] }, sitemap: "https://tokenturn.vercel.app/sitemap.xml", host: "https://tokenturn.vercel.app" };
}
