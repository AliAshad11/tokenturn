import Link from "next/link";
import { GuideByline, GuideCrossLinks } from "@/components/GuideExtras";
import { blogPostingJsonLd, guideBySlug, guideMetadata } from "@/lib/seo";

const guide = guideBySlug("reduce-patient-waiting-time-clinic");
export const metadata = guideMetadata(guide);
export default function Article(){
 return(<div className="wrap section prose">
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd(guide)) }} />
  <p className="eyebrow">Guide · 6 min read</p>
  <h1>Reduce patient waiting time at your clinic: 9 changes that actually work</h1>
  <GuideByline guide={guide} />
  <p className="lead">You cannot clone your doctor. But most waiting-room anger is not about the wait itself — it is about uncertainty and unfairness. These nine changes attack both. For the day-to-day habits behind them, see our <Link href="/blog/walk-in-patient-queue-management-tips">walk-in patient queue management tips</Link>.</p>
  <h2>1. Tell people the wait, honestly</h2>
  <p>An estimated wait that updates ("about 25 minutes") calms patients more than any apology. Base it on your real consultation durations by visit type: a lab review is five minutes, a dental visit is twenty.</p>
  <h2>2. Triage at the door</h2>
  <p>Screen for red flags when the patient arrives, not when their turn comes. Urgent cases seen early prevent emergencies and complaints.</p>
  <h2>3. Separate quick visits</h2>
  <p>Follow-ups and report reviews are short. If your queue mixes them fairly with long consultations, the average wait falls for everyone.</p>
  <h2>4. Make the order visible</h2>
  <p>A token board ends "I was here first" disputes. Fairness people can see is fairness people accept.</p>
  <h2>5. Staff for the peak, not the average</h2>
  <p>Track arrivals by hour for a week. Most clinics have a brutal 9–11 a.m. and a quiet afternoon. Shift a helper into the peak instead of hiring for the whole day.</p>
  <h2>6. Reduce no-show damage</h2>
  <p>Mark no-shows quickly and call the next patient immediately. A queue that stalls for absent patients punishes everyone present.</p>
  <h2>7. Prepare before the patient enters</h2>
  <p>Reason for visit and visit type recorded at reception means the doctor starts informed, and consultations get shorter.</p>
  <h2>8. Review the day, briefly</h2>
  <p>Five minutes at closing: patients seen, average wait, peak hour. Small weekly adjustments beat one big reorganisation.</p>
  <h2>9. Keep the system simple enough to survive Mondays</h2>
  <p>If adding a patient takes more than a few seconds, staff will abandon the system at the exact moment it is needed most. That is the design rule behind TokenTurn's <Link href="/features">features</Link>: one short form at reception, and the board, estimates and doctor view update themselves.</p>
  <p><Link className="btn btn-amber" href="/signup">Try TokenTurn free</Link>{" "}<Link className="btn btn-ghost" href="/blog/clinic-token-system-for-small-clinics">Read the token system guide</Link></p>
  <GuideCrossLinks currentSlug="reduce-patient-waiting-time-clinic" />
 </div>);
}
