import Link from "next/link";
import { AUTHOR, GUIDES } from "@/lib/seo";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// "2027-01-01" -> "1 January 2027" (parsed by hand so the rendered date
// never shifts with the server timezone).
export function formatGuideDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function GuideByline({ guide }) {
  return (
    <p className="updated">
      By <a href={AUTHOR.url}>{AUTHOR.name}</a> · Published{" "}
      <time dateTime={guide.published}>{formatGuideDate(guide.published)}</time>
      {guide.modified !== guide.published && (
        <>
          {" "}· Updated <time dateTime={guide.modified}>{formatGuideDate(guide.modified)}</time>
        </>
      )}{" "}
      · {guide.mins} min read
    </p>
  );
}

// Cards for the blog index and the home-page guide block.
export function GuideCards({ guides = GUIDES, headingLevel = 2 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <div className="grid-2" style={{ marginTop: 30 }}>
      {guides.map((g) => (
        <article className="card blog-card" key={g.slug}>
          <span className="badge">{g.mins} min read</span>
          <Heading>
            <Link href={`/blog/${g.slug}`}>{g.title}</Link>
          </Heading>
          <p>{g.excerpt}</p>
          <p className="hint">
            <time dateTime={g.published}>{formatGuideDate(g.published)}</time>
          </p>
          <Link className="btn btn-ghost btn-small" href={`/blog/${g.slug}`}>
            Read guide
          </Link>
        </article>
      ))}
    </div>
  );
}

// End-of-guide cross-links: the other guides, plus the product pages a
// reader deciding on a queue system usually wants next.
export function GuideCrossLinks({ currentSlug }) {
  const others = GUIDES.filter((g) => g.slug !== currentSlug);
  return (
    <nav aria-label="Keep reading" style={{ marginTop: 40 }}>
      <h2>Keep reading</h2>
      <ul>
        {others.map((g) => (
          <li key={g.slug}>
            <Link href={`/blog/${g.slug}`}>{g.title}</Link>
          </li>
        ))}
      </ul>
      <p>
        Ready to see it running? Read{" "}
        <Link href="/how-it-works">how TokenTurn works</Link>, browse the{" "}
        <Link href="/features">features</Link>, or check{" "}
        <Link href="/pricing">pricing</Link> — the Free plan is $0 and needs no card.
      </p>
    </nav>
  );
}
