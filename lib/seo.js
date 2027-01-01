// Central SEO definitions for TokenTurn.
//
// Every public page, guide and private route gets its title, description,
// canonical, Open Graph and Twitter metadata from this one registry, so a
// page can never silently inherit the home page's canonical or social card.
// The sitemap is derived from the same registry (indexable pages + guides
// only), which keeps sitemap, canonicals and social tags in agreement.
//
// Relative import (not the @/ alias) so node --test can import this file
// and the sitemap/robots modules that depend on it.
import { PURPOSE } from "../components/siteData.js";

export const SITE_URL = "https://tokenturn.vercel.app";
export const SITE_NAME = "TokenTurn";
export const AUTHOR = { name: "Ali Ashhad", url: "https://github.com/AliAshad11" };

// 1200x630 PNG (rendered from the original og-image.svg artwork). Social
// crawlers do not reliably render SVG preview images, so PNG everywhere.
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "TokenTurn waiting-room display showing token A-003 now serving, with the next tokens and their estimated waits",
};

// Guides, newest first for the blog index and home-page guide block.
// `title` is the on-page H1 / card title; `metaTitle` is the <title> and
// social title. Dates are fixed publication dates, never "today".
export const GUIDES = [
  {
    slug: "walk-in-patient-queue-management-tips",
    title: "Walk-in patient queue management tips for small clinics",
    metaTitle: "Walk-In Patient Queue Management Tips for Small Clinics",
    description:
      "Walk-in patient queue management tips that work in a small clinic: a visible order, honest wait estimates, fair urgent priority, no-show handling and a calmer reception desk.",
    excerpt:
      "A visible order, honest waits, fair urgent priority and quick no-show handling — the everyday habits that keep a walk-in queue calm.",
    mins: 6,
    published: "2027-01-01",
    modified: "2027-01-01",
  },
  {
    slug: "clinic-token-system-vs-paper-register",
    title: "Clinic token system vs paper register: which queue is fairer?",
    metaTitle: "Clinic Token System vs Paper Register — Honest Comparison",
    description:
      "Clinic token system vs paper register, compared honestly: fairness, privacy, urgent patients, wait estimates, cost and the cases where paper is still enough.",
    excerpt:
      "Paper is free and familiar. A token system is visible and fair. An honest side-by-side, including when the register is still enough.",
    mins: 6,
    published: "2027-01-01",
    modified: "2027-01-01",
  },
  {
    slug: "clinic-token-system-for-small-clinics",
    title: "Clinic token system for small clinics: a practical setup guide",
    metaTitle: "Clinic Token System for Small Clinics — Setup Guide",
    description:
      "Set up a clinic token system for a small clinic: token numbers, waiting-room display, urgent priority and honest wait times.",
    excerpt:
      "How a simple token system replaces the notebook queue, what to print, what to display, and how to handle urgent patients fairly.",
    mins: 5,
    published: "2026-12-31",
    modified: "2027-01-01",
  },
  {
    slug: "reduce-patient-waiting-time-clinic",
    title: "Reduce patient waiting time at your clinic: 9 changes that actually work",
    metaTitle: "Reduce Patient Waiting Time at Your Clinic — 9 Changes",
    description:
      "Practical ways to reduce patient waiting time in a small clinic: honest estimates, queue priority, visit types, peak-hour planning and queue visibility.",
    excerpt:
      "Honest wait estimates, visit-type scheduling, queue priority at the door and peak-hour staffing — small changes, calmer mornings.",
    mins: 6,
    published: "2026-12-31",
    modified: "2027-01-01",
  },
];

export const guideBySlug = (slug) => GUIDES.find((g) => g.slug === slug);

// Indexable public pages. `title` is the short page title (the root layout
// template appends "· TokenTurn"); home uses an absolute title so it does
// not become "TokenTurn — … · TokenTurn". `lastModified` is a fixed date
// that is bumped by hand when the page content meaningfully changes.
export const PAGES = {
  home: {
    path: "/",
    title: "TokenTurn — A Simple Token Queue for Small Clinics",
    absoluteTitle: true,
    description: PURPOSE,
    priority: 1,
    lastModified: "2027-01-01",
  },
  howItWorks: {
    path: "/how-it-works",
    title: "How TokenTurn Works",
    ogTitle: "How TokenTurn Works",
    description:
      "How TokenTurn runs a small clinic queue: reception adds walk-in patients, each gets a token number, the doctor calls them in order, and the waiting-room screen shows whose turn it is.",
    ogDescription:
      "Reception adds walk-ins, each patient gets a token, the doctor calls them in order, and the waiting-room screen shows whose turn it is.",
    priority: 0.9,
    lastModified: "2027-01-01",
  },
  features: {
    path: "/features",
    title: "Features",
    ogTitle: "TokenTurn Features",
    description:
      "TokenTurn features for small clinics: token numbers for walk-ins, waiting-room display, wait estimates, urgent-priority suggestions, staff roles, analytics and end-of-day summaries.",
    ogDescription:
      "Tokens, waiting-room display, wait estimates, urgent-priority suggestions, roles and summaries for small clinics.",
    priority: 0.9,
    lastModified: "2027-01-01",
  },
  pricing: {
    path: "/pricing",
    title: "Pricing",
    ogTitle: "TokenTurn Pricing",
    description:
      "TokenTurn pricing: Free $0, Pro $9/month and Clinic Plus $19/month (USD) for small clinic token queues. Billed through Paddle, cancel anytime, 14-day goodwill refund on your first subscription.",
    ogDescription: "Free $0, Pro $9/month, Clinic Plus $19/month (USD). Billed through Paddle, cancel anytime.",
    priority: 0.9,
    lastModified: "2027-01-01",
  },
  faq: {
    path: "/faq",
    title: "Frequently Asked Questions",
    ogTitle: "TokenTurn — Frequently Asked Questions",
    description:
      "Answers about TokenTurn: how the token queue works, display hardware, staff roles, patient privacy, Paddle payments, cancellation and refunds.",
    ogDescription: "How the token queue works, display hardware, roles, privacy, payments, cancellation and refunds.",
    priority: 0.8,
    lastModified: "2027-01-01",
  },
  blog: {
    path: "/blog",
    title: "Clinic Queue Guides",
    ogTitle: "Clinic Queue Guides · TokenTurn",
    description:
      "Practical guides for small clinics: token systems, reducing patient waiting time, walk-in queue management, and calmer reception desks.",
    ogDescription:
      "Practical guides for small clinics: token systems, reducing patient waiting time, walk-in queue management, and calmer reception desks.",
    priority: 0.7,
    lastModified: "2027-01-01",
  },
  about: {
    path: "/about",
    title: "About",
    ogTitle: "About TokenTurn",
    description:
      "TokenTurn is a simple token queue for small clinics, built by Ali Ashhad. Why it exists, how it is built, and what it deliberately does not do.",
    ogDescription: "A simple token queue for small clinics, built by Ali Ashhad.",
    priority: 0.6,
    lastModified: "2027-01-01",
  },
  contact: {
    path: "/contact",
    title: "Contact",
    ogTitle: "Contact TokenTurn",
    description:
      "Contact TokenTurn: questions about the small-clinic token queue, setup help, billing or refunds. Send a message and we reply by email.",
    ogDescription: "Questions about the token queue, setup help, billing or refunds — send us a message.",
    priority: 0.6,
    lastModified: "2027-01-01",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy",
    ogTitle: "TokenTurn Privacy Policy",
    description:
      "How TokenTurn handles clinic and patient data: privacy-safe waiting-room display, hashed passwords, Paddle payments, no selling data, no advertising trackers.",
    ogDescription: "What TokenTurn stores, what the public screen shows, and how payments are handled by Paddle.",
    priority: 0.4,
    lastModified: "2027-01-01",
  },
  terms: {
    path: "/terms",
    title: "Terms of Service",
    ogTitle: "TokenTurn Terms of Service",
    description:
      "TokenTurn terms of service: accounts and roles, acceptable use, plans and Paddle billing, auto-renewal, cancellation, availability and liability.",
    ogDescription: "Accounts, acceptable use, plans, Paddle billing, auto-renewal and cancellation.",
    priority: 0.4,
    lastModified: "2027-01-01",
  },
  refundPolicy: {
    path: "/refund-policy",
    title: "Refund Policy",
    ogTitle: "TokenTurn Refund Policy",
    description:
      "TokenTurn refund policy: 14-day goodwill refund on your first subscription payment, refunds processed through Paddle, how to cancel, and what happens after a refund.",
    ogDescription: "14-day goodwill refund on your first subscription payment, processed through Paddle.",
    priority: 0.4,
    lastModified: "2027-01-01",
  },
};

// Non-indexable routes. Each still gets its own title, description,
// canonical and social card so nothing inherits the home page's, but search
// engines are told not to index them. Login/signup keep `follow` so links
// out of them (forgot password, create clinic) are still followed; the
// signed-in and kiosk routes are noindex,nofollow.
export const PRIVATE_PAGES = {
  login: {
    path: "/login",
    title: "Log in",
    ogTitle: "Log in to TokenTurn",
    description: "Log in to TokenTurn to run your clinic's token queue, or try the demo clinic first.",
    robots: { index: false, follow: true },
  },
  signup: {
    path: "/signup",
    title: "Sign up",
    ogTitle: "Create your clinic on TokenTurn",
    description:
      "Create your clinic on TokenTurn free: token queue for walk-in patients, waiting-room display and honest wait estimates. No card needed.",
    robots: { index: false, follow: true },
  },
  dashboard: {
    path: "/dashboard",
    title: "Clinic Queue Dashboard",
    ogTitle: "TokenTurn Dashboard",
    description: "Your clinic's live token queue: add walk-in patients, call the next token and review the day.",
    robots: { index: false, follow: false },
  },
  settings: {
    path: "/settings",
    title: "Clinic Settings",
    ogTitle: "TokenTurn Settings",
    description: "Manage your TokenTurn clinic, team members, roles and waiting-room display link.",
    robots: { index: false, follow: false },
  },
  display: {
    path: "/display",
    title: "Waiting-Room Display",
    ogTitle: "TokenTurn Waiting-Room Display",
    description:
      "The TokenTurn waiting-room display: now-serving and next tokens for your clinic, updated automatically. Token numbers and first initials only.",
    robots: { index: false, follow: false },
  },
  admin: {
    path: "/admin",
    title: "Platform Admin",
    ogTitle: "TokenTurn Platform Admin",
    description: "TokenTurn platform admin panel: clinics, users, payment events, contact messages and email log.",
    robots: { index: false, follow: false },
  },
  forgotPassword: {
    path: "/forgot-password",
    title: "Forgot Password",
    ogTitle: "Reset your TokenTurn password",
    description: "Request a TokenTurn password reset link by email.",
    robots: { index: false, follow: false },
  },
  resetPassword: {
    path: "/reset-password",
    title: "Reset Password",
    ogTitle: "Choose a new TokenTurn password",
    description: "Choose a new TokenTurn password using the one-time link sent to your email.",
    robots: { index: false, follow: false },
  },
  notFound: {
    path: "/404",
    noCanonical: true,
    title: "Page not found",
    ogTitle: "Page not found · TokenTurn",
    description:
      "This TokenTurn page does not exist or has moved. Head back home to see the simple token queue for small clinics.",
    robots: { index: false, follow: false },
  },
};

// Build a complete Next.js metadata object for one registry entry:
// canonical, Open Graph and a matching unique Twitter card, every time.
export function pageMetadata(page) {
  const ogTitle = page.ogTitle || page.title;
  const ogDescription = page.ogDescription || page.description;
  const metadata = {
    title: page.absoluteTitle ? { absolute: page.title } : page.title,
    description: page.description,
    ...(page.noCanonical ? {} : { alternates: { canonical: page.path } }),
    openGraph: {
      type: page.type || "website",
      url: `${SITE_URL}${page.path === "/" ? "/" : page.path}`,
      siteName: SITE_NAME,
      title: ogTitle,
      description: ogDescription,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }],
    },
    robots: page.robots || { index: true, follow: true },
  };
  if (page.type === "article") {
    metadata.authors = [AUTHOR];
    metadata.openGraph.authors = [AUTHOR.name];
    if (page.published) metadata.openGraph.publishedTime = page.published;
    if (page.modified) metadata.openGraph.modifiedTime = page.modified;
  }
  return metadata;
}

export function guideMetadata(guide) {
  return pageMetadata({
    path: `/blog/${guide.slug}`,
    title: guide.metaTitle,
    ogTitle: guide.metaTitle,
    description: guide.description,
    type: "article",
    published: guide.published,
    modified: guide.modified,
  });
}

// Sitemap entries: indexable public pages and guides only. Auth, signed-in,
// kiosk and API routes never appear here.
export const SITEMAP_ENTRIES = [
  ...Object.values(PAGES).map((p) => ({
    url: `${SITE_URL}${p.path === "/" ? "" : p.path}`,
    lastModified: p.lastModified,
    changeFrequency: "monthly",
    priority: p.priority,
  })),
  ...GUIDES.map((g) => ({
    url: `${SITE_URL}/blog/${g.slug}`,
    lastModified: g.modified,
    changeFrequency: "monthly",
    priority: 0.7,
  })),
];

// Site-wide structured data: Organization + WebSite + the SoftwareApplication
// with its real plan offers. No ratings or reviews — none exist yet.
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/icon.svg`,
        founder: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url },
        sameAs: ["https://github.com/AliAshad11/tokenturn"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: PURPOSE,
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#software`,
        name: SITE_NAME,
        url: SITE_URL,
        applicationCategory: "HealthApplication",
        operatingSystem: "Web",
        description: PURPOSE,
        author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url },
        publisher: { "@id": `${SITE_URL}/#organization` },
        offers: [
          { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
          { "@type": "Offer", name: "Pro", price: "9", priceCurrency: "USD" },
          { "@type": "Offer", name: "Clinic Plus", price: "19", priceCurrency: "USD" },
        ],
      },
    ],
  };
}

export function blogPostingJsonLd(guide) {
  const url = `${SITE_URL}/blog/${guide.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: guide.title,
    description: guide.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: [`${SITE_URL}${OG_IMAGE.url}`],
    datePublished: guide.published,
    dateModified: guide.modified,
    inLanguage: "en",
    author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url },
    publisher: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
}
