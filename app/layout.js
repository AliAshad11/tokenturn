import "./globals.css";
import Header from "@/components/Header";
import AuthProvider from "@/components/AuthProvider";
import ScrollToTop from "@/components/ScrollToTop";
import Footer from "@/components/Footer";
import { AUTHOR, PAGES, SITE_URL, pageMetadata, siteJsonLd } from "@/lib/seo";

// Root metadata is the home page's card plus the title template every child
// page inherits ("%s · TokenTurn"). The home page itself sets an absolute
// title (lib/seo.js) so it never renders "TokenTurn — … · TokenTurn".
export const metadata = {
  ...pageMetadata(PAGES.home),
  metadataBase: new URL(SITE_URL),
  title: { default: PAGES.home.title, template: "%s · TokenTurn" },
  keywords: ["clinic token system", "patient queue", "clinic queue system", "waiting room display", "small clinic software", "token number queue"],
  authors: [AUTHOR],
  creator: AUTHOR.name,
};
export const viewport = { themeColor: "#0b3b36", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to main content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd()) }} />
        <AuthProvider>
          <ScrollToTop />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
