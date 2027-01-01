import { PRIVATE_PAGES, pageMetadata } from "@/lib/seo";

// Signed-in clinic queue. Its own canonical and noindex,nofollow so it
// never inherits the home page's indexable metadata.
export const metadata = pageMetadata(PRIVATE_PAGES.dashboard);

export default function Layout({ children }) {
  return children;
}
