import Link from "next/link";
import { FAQS } from "@/components/siteData";
import { PAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(PAGES.faq);

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function Faq() {
  return (
    <div className="wrap section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <p className="eyebrow">FAQ</p>
      <h1>Questions, answered plainly</h1>
      <p className="lead">
        How the token queue works, what screen you need, how payments and refunds work, and what patients
        can see. Still unsure? <Link href="/contact">Ask us</Link>.
      </p>
      <div className="faq-list" style={{ marginTop: 32 }}>
        {FAQS.map((f) => (
          <details className="faq-item" key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <p style={{ marginTop: 30, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link className="btn btn-amber" href="/signup">Create your clinic free</Link>
        <Link className="btn btn-ghost" href="/pricing">See pricing</Link>
        <Link className="btn btn-ghost" href="/contact">Contact us</Link>
      </p>
    </div>
  );
}
