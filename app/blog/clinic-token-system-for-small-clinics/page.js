import Link from "next/link";
import { GuideByline, GuideCrossLinks } from "@/components/GuideExtras";
import { blogPostingJsonLd, guideBySlug, guideMetadata } from "@/lib/seo";

const guide = guideBySlug("clinic-token-system-for-small-clinics");
export const metadata = guideMetadata(guide);
export default function Article(){
 return(<div className="wrap section prose">
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd(guide)) }} />
  <p className="eyebrow">Guide · 5 min read</p>
  <h1>Clinic token system for small clinics: a practical setup guide</h1>
  <GuideByline guide={guide} />
  <p className="lead">A token system sounds like hospital equipment. In a small clinic it is simply this: every patient gets a number, everyone can see whose turn it is, and urgent cases jump the queue openly instead of secretly.</p>
  <h2>Why the notebook queue fails</h2>
  <p>When the queue lives in a notebook, only the receptionist knows the order. Patients ask again and again, latecomers argue, and a genuinely urgent patient can wait behind six routine follow-ups because nobody flagged them. The fix is visibility, not more staff. If you are weighing the change, our <Link href="/blog/clinic-token-system-vs-paper-register">clinic token system vs paper register</Link> comparison lays out where paper still wins and where it quietly costs you.</p>
  <h2>What you need</h2>
  <ul>
    <li><strong>A token for every walk-in</strong> — a short code like A-014 that resets daily and is easy to call out.</li>
    <li><strong>A visible board</strong> — a TV, tablet or monitor showing now-serving and next tokens. Show tokens and first initials only, never full names.</li>
    <li><strong>A priority rule</strong> — decide in advance which symptoms go first (chest pain, breathing difficulty, bleeding, high fever in infants) so the decision is a policy, not an argument.</li>
    <li><strong>An honest wait estimate</strong> — patients tolerate waiting far better when they know roughly how long. Estimate from your real consultation times, not hope.</li>
  </ul>
  <h2>A morning with tokens</h2>
  <p>Reception adds each walk-in in seconds and hands over the token. The board updates itself. The doctor calls the next patient from their screen, adds notes, and completes the visit — the next token appears automatically. At closing time you can see how many patients were seen, the average wait and when the rush peaked, so tomorrow's staffing is a decision, not a guess.</p>
  <h2>Common mistakes</h2>
  <ul>
    <li>Calling full names on a public screen — a privacy problem and an embarrassment for sensitive visits.</li>
    <li>Letting "urgent" mean "whoever shouts loudest" — write the red-flag list down.</li>
    <li>Promising exact times — give ranges ("about 20 minutes") and update them.</li>
  </ul>
  <p>TokenTurn was built for exactly this setup — see <Link href="/how-it-works">how it works</Link> step by step, or the full <Link href="/features">feature list</Link> — and it is free to try with a demo clinic.</p>
  <p><Link className="btn btn-amber" href="/signup">Set up your clinic free</Link>{" "}<Link className="btn btn-ghost" href="/blog/reduce-patient-waiting-time-clinic">Next guide: reduce waiting time</Link></p>
  <GuideCrossLinks currentSlug="clinic-token-system-for-small-clinics" />
 </div>);
}
