import "./globals.css";
import Header from "@/components/Header";
import AuthProvider from "@/components/AuthProvider";
import ScrollToTop from "@/components/ScrollToTop";
import Footer from "@/components/Footer";

const site = "https://tokenturn.vercel.app";
export const metadata = {
  metadataBase: new URL(site),
  title: { default: "TokenTurn — Smart Patient Queue for Small Clinics", template: "%s · TokenTurn" },
  description: "TokenTurn helps small clinics run a calm patient queue: token numbers, live waiting-room display, smart wait-time predictions, triage suggestions and end-of-day summaries. Free and open source.",
  keywords: ["clinic queue system", "patient token system", "clinic management", "waiting room display", "appointment queue", "small clinic software"],
  authors: [{ name: "Ali Ashhad", url: "https://github.com/AliAshad11" }],
  creator: "Ali Ashhad",
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: site, siteName: "TokenTurn", title: "TokenTurn — Smart Patient Queue for Small Clinics", description: "Token numbers, live display, wait predictions and triage suggestions for small clinics.", images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn clinic queue board preview" }] },
  twitter: { card: "summary_large_image", title: "TokenTurn — Smart Patient Queue for Small Clinics", description: "A calm queue for busy clinics.", images: ["/og-image.svg"] },
  robots: { index: true, follow: true },
};
export const viewport = { themeColor: "#0b3b36", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org", "@type": "WebApplication", name: "TokenTurn",
  url: site, applicationCategory: "HealthApplication", operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@type": "Person", name: "Ali Ashhad", url: "https://github.com/AliAshad11" },
  description: "Smart patient-queue system for small clinics with wait-time prediction and triage suggestions.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <AuthProvider>
          <ScrollToTop />
          <Header />
          <main>{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
