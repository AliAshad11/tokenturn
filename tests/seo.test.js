import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../app/sitemap.js";
import robots from "../app/robots.js";
import {
  GUIDES,
  OG_IMAGE,
  PAGES,
  PRIVATE_PAGES,
  SITE_URL,
  blogPostingJsonLd,
  guideMetadata,
  pageMetadata,
  siteJsonLd,
} from "../lib/seo.js";

const root = new URL("..", import.meta.url).pathname;
const read = (rel) => readFileSync(join(root, rel), "utf8");

test("sitemap lists only indexable public pages and guides", () => {
  const urls = sitemap().map((e) => e.url);
  for (const banned of ["/login", "/signup", "/dashboard", "/settings", "/admin", "/display", "/api", "/forgot-password", "/reset-password"]) {
    assert.ok(!urls.some((u) => u === `${SITE_URL}${banned}` || u.startsWith(`${SITE_URL}${banned}/`)), `sitemap must not contain ${banned}`);
  }
  for (const page of Object.values(PAGES)) {
    const expected = page.path === "/" ? SITE_URL : `${SITE_URL}${page.path}`;
    assert.ok(urls.includes(expected), `sitemap missing ${expected}`);
  }
  for (const guide of GUIDES) {
    assert.ok(urls.includes(`${SITE_URL}/blog/${guide.slug}`), `sitemap missing guide ${guide.slug}`);
  }
  assert.equal(new Set(urls).size, urls.length, "sitemap urls are unique");
});

test("sitemap lastModified dates are fixed, not generated per request", () => {
  for (const entry of sitemap()) {
    assert.match(String(entry.lastModified), /^\d{4}-\d{2}-\d{2}$/, `fixed date for ${entry.url}`);
  }
  assert.doesNotMatch(read("app/sitemap.js"), /new Date\(\)/);
  assert.doesNotMatch(read("lib/seo.js"), /lastModified:\s*new Date/);
});

test("robots allows the site, blocks private routes, keeps noindex pages crawlable", () => {
  const r = robots();
  assert.equal(r.rules.userAgent, "*");
  assert.equal(r.rules.allow, "/");
  assert.deepEqual([...r.rules.disallow].sort(), ["/admin", "/api/", "/dashboard", "/settings"]);
  // Forgot/reset must stay crawlable so their noindex tag is actually read.
  assert.ok(!r.rules.disallow.includes("/forgot-password"));
  assert.ok(!r.rules.disallow.includes("/reset-password"));
  assert.equal(r.sitemap, `${SITE_URL}/sitemap.xml`);
});

test("every public page and guide has unique canonical, OG and Twitter metadata", () => {
  const metas = [
    ...Object.values(PAGES).map((p) => pageMetadata(p)),
    ...GUIDES.map((g) => guideMetadata(g)),
  ];
  const canonicals = metas.map((m) => m.alternates.canonical);
  assert.equal(new Set(canonicals).size, canonicals.length, "canonicals unique");
  const twitterTitles = metas.map((m) => m.twitter.title);
  assert.equal(new Set(twitterTitles).size, twitterTitles.length, "twitter titles unique per page");
  for (const m of metas) {
    assert.equal(m.twitter.card, "summary_large_image");
    assert.ok(m.twitter.title && m.twitter.description, "twitter title/description set");
    assert.equal(m.twitter.images[0].url, "/og-image.png");
    assert.ok(m.twitter.images[0].alt.length > 20, "twitter image alt text");
    assert.equal(m.openGraph.images[0].url, "/og-image.png");
    assert.equal(m.openGraph.images[0].width, 1200);
    assert.equal(m.openGraph.images[0].height, 630);
    assert.ok(m.openGraph.url.startsWith(SITE_URL), "absolute OG url");
    assert.deepEqual(m.robots, { index: true, follow: true });
  }
});

test("home title is absolute so the template cannot duplicate TokenTurn", () => {
  const home = pageMetadata(PAGES.home);
  assert.deepEqual(home.title, { absolute: "TokenTurn — A Simple Token Queue for Small Clinics" });
  assert.equal(home.alternates.canonical, "/");
});

test("blog index is a website, guides are articles with author and dates", () => {
  assert.equal(pageMetadata(PAGES.blog).openGraph.type, "website");
  for (const guide of GUIDES) {
    const m = guideMetadata(guide);
    assert.equal(m.openGraph.type, "article");
    assert.equal(m.openGraph.publishedTime, guide.published);
    assert.equal(m.openGraph.modifiedTime, guide.modified);
    assert.equal(m.authors[0].name, "Ali Ashhad");
    const ld = blogPostingJsonLd(guide);
    assert.equal(ld["@type"], "BlogPosting");
    assert.equal(ld.headline, guide.title);
    assert.equal(ld.datePublished, guide.published);
    assert.equal(ld.author.name, "Ali Ashhad");
    assert.equal(ld.url, `${SITE_URL}/blog/${guide.slug}`);
  }
});

test("private routes have their own canonical and correct robots", () => {
  for (const key of ["login", "signup"]) {
    const m = pageMetadata(PRIVATE_PAGES[key]);
    assert.deepEqual(m.robots, { index: false, follow: true }, key);
    assert.equal(m.alternates.canonical, `/${key}`);
  }
  for (const key of ["dashboard", "settings", "display", "admin", "forgotPassword", "resetPassword"]) {
    const m = pageMetadata(PRIVATE_PAGES[key]);
    assert.deepEqual(m.robots, { index: false, follow: false }, key);
    assert.notEqual(m.alternates.canonical, "/", `${key} must not inherit home canonical`);
    assert.ok(m.twitter.title, `${key} has its own twitter title`);
  }
  // The client-component routes get metadata from per-route layouts.
  for (const route of ["dashboard", "settings", "display"]) {
    assert.ok(existsSync(join(root, `app/${route}/layout.js`)), `${route} layout exists`);
    assert.match(read(`app/${route}/layout.js`), new RegExp(`PRIVATE_PAGES\\.${route}`));
  }
});

test("404 metadata has a description and noindex", () => {
  const m = pageMetadata(PRIVATE_PAGES.notFound);
  assert.ok(m.description.length > 40);
  assert.deepEqual(m.robots, { index: false, follow: false });
  assert.match(read("app/not-found.js"), /PRIVATE_PAGES\.notFound/);
});

test("site JSON-LD is an Organization + WebSite + SoftwareApplication graph, no fake ratings", () => {
  const ld = siteJsonLd();
  const types = ld["@graph"].map((n) => n["@type"]);
  assert.deepEqual(types, ["Organization", "WebSite", "SoftwareApplication"]);
  const app = ld["@graph"].find((n) => n["@type"] === "SoftwareApplication");
  assert.deepEqual(app.offers.map((o) => o.price), ["0", "9", "19"]);
  assert.ok(!JSON.stringify(ld).includes("aggregateRating"));
  assert.ok(!JSON.stringify(ld).includes("review"));
});

test("OG image is a real 1200x630 PNG and no page references the old SVG", () => {
  const png = readFileSync(join(root, "public/og-image.png"));
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.equal(OG_IMAGE.url, "/og-image.png");
  const walk = (dir) =>
    readdirSync(join(root, dir)).flatMap((name) => {
      const rel = join(dir, name);
      return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
    });
  for (const rel of [...walk("app"), ...walk("components")]) {
    if (rel.endsWith(".js")) assert.doesNotMatch(read(rel), /og-image\.svg/, rel);
  }
});

test("every public page file builds metadata through the SEO helper", () => {
  const publicFiles = [
    "app/page.js", "app/how-it-works/page.js", "app/features/page.js", "app/pricing/page.js",
    "app/faq/page.js", "app/about/page.js", "app/contact/page.js", "app/blog/page.js",
    "app/privacy/page.js", "app/terms/page.js", "app/refund-policy/page.js",
    "app/login/page.js", "app/signup/page.js",
  ];
  for (const rel of publicFiles) {
    assert.match(read(rel), /export const metadata = (pageMetadata|guideMetadata)\(/, rel);
  }
  for (const guide of GUIDES) {
    const rel = `app/blog/${guide.slug}/page.js`;
    assert.ok(existsSync(join(root, rel)), `${rel} exists`);
    const src = read(rel);
    assert.match(src, /guideMetadata\(guide\)/, rel);
    assert.match(src, /blogPostingJsonLd\(guide\)/, rel);
    assert.match(src, /GuideByline/, rel);
    assert.match(src, /GuideCrossLinks/, rel);
  }
});

test("internal hrefs in app and components point at real routes", () => {
  const routes = new Set();
  const collect = (dir, prefix) => {
    for (const name of readdirSync(join(root, dir))) {
      const rel = join(dir, name);
      if (statSync(join(root, rel)).isDirectory()) collect(rel, `${prefix}/${name}`);
      else if (name === "page.js") routes.add(prefix || "/");
    }
  };
  collect("app", "");
  const walk = (dir) =>
    readdirSync(join(root, dir)).flatMap((name) => {
      const rel = join(dir, name);
      return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
    });
  for (const rel of [...walk("app"), ...walk("components")]) {
    if (!rel.endsWith(".js")) continue;
    for (const match of read(rel).matchAll(/href=(?:"(\/[^"]*)"|\{`(\/[^`]*)`\})/g)) {
      const href = (match[1] || match[2]).split("?")[0].split("#")[0];
      if (href.includes("${")) {
        const prefix = href.split("${")[0].replace(/\/$/, "");
        assert.ok([...routes].some((r) => r === prefix || r.startsWith(`${prefix}/`)), `${rel}: ${href}`);
      } else {
        assert.ok(routes.has(href), `${rel}: dead link ${href}`);
      }
    }
  }
});
