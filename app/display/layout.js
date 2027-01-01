import { PRIVATE_PAGES, pageMetadata } from "@/lib/seo";

// Waiting-room kiosk board. Its own canonical and noindex,nofollow so it
// never inherits the home page's indexable metadata.
export const metadata = pageMetadata(PRIVATE_PAGES.display);

export default function Layout({ children }) {
  return children;
}
