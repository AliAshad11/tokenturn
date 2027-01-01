import Link from "next/link";
import { GuideCards } from "@/components/GuideExtras";
import { GUIDES, PAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(PAGES.blog);

export default function Blog() {
  return (
    <div className="wrap section">
      <p className="eyebrow">Guides for clinic teams</p>
      <h1>Run a calmer clinic.</h1>
      <p className="lead">
        Short, practical guides written for receptionists, doctors and clinic owners — no jargon, no
        fluff. New here? Start with <Link href="/how-it-works">how TokenTurn works</Link>, or compare{" "}
        <Link href="/features">the features</Link> and <Link href="/pricing">pricing</Link>.
      </p>
      <GuideCards guides={GUIDES} />
    </div>
  );
}
