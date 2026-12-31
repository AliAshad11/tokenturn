export const dynamic = "force-static";
export default function sitemap() {
  const base = "https://tokenturn.vercel.app";
  return ["", "/features", "/about", "/contact", "/display", "/login", "/signup", "/pricing", "/blog", "/blog/clinic-token-system-for-small-clinics", "/blog/reduce-patient-waiting-time-clinic", "/privacy"].map((p) => ({
    url: `${base}${p}`, lastModified: new Date(), changeFrequency: "monthly", priority: p === "" ? 1 : 0.7,
  }));
}
