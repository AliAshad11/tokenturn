import { PRIVATE_PAGES, pageMetadata } from "@/lib/seo";

// Signed-in clinic settings. Its own canonical and noindex,nofollow so it
// never inherits the home page's indexable metadata.
export const metadata = pageMetadata(PRIVATE_PAGES.settings);

export default function Layout({ children }) {
  return children;
}
