import "./globals.css";
import Header from "@/components/Header";
import AuthProvider from "@/components/AuthProvider";
import ScrollToTop from "@/components/ScrollToTop";
import Footer from "@/components/Footer";
import { PURPOSE } from "@/components/siteData";

const site = "https://tokenturn.vercel.app";
export const metadata = {
  metadataBase: new URL(site),
  title: { default: "TokenTurn — A Simple Token Queue for Small Clinics", template: "%s · TokenTurn" },
  description: PURPOSE,
  keywords: ["clinic token system", "patient queue", "clinic queue system", "waiting room display", "small clinic software", "token number queue"],
  authors: [{ name: "Ali Ashhad", url: "https://github.com/AliAshad11" }],
  creator: "Ali Ashhad",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", url: site, siteName: "TokenTurn",
    title: "TokenTurn — A Simple Token Queue for Small Clinics",
    description: PURPOSE,
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
  twitter: { card: "summary_large_image", title: "TokenTurn — A Simple Token Queue for Small Clinics", description: PURPOSE, images: ["/og-image.svg"] },
  robots: { index: true, follow: true },
};
export const viewport = { themeColor: "#0b3b36", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "TokenTurn",
  url: site,
  applicationCategory: "HealthApplication",
  operatingSystem: "Web",
  description: PURPOSE,
  author: { "@type": "Person", name: "Ali Ashhad", url: "https://github.com/AliAshad11" },
  offers: [
    { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
    { "@type": "Offer", name: "Pro", price: "9", priceCurrency: "USD" },
    { "@type": "Offer", name: "Clinic Plus", price: "19", priceCurrency: "USD" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to main content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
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
