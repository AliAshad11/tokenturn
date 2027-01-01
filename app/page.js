import Link from "next/link";
import Icon from "@/components/Icons";
import { PURPOSE, PLANS_DISPLAY, FAQS } from "@/components/siteData";
import { GuideCards } from "@/components/GuideExtras";
import { PAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(PAGES.home);

const features = [
  ["ticket", "A token for every walk-in", "Reception adds the patient and TokenTurn issues a token like A-014. Patients watch the screen instead of crowding the desk."],
  ["monitor", "Waiting-room screen", "A big, clear display shows now-serving and next tokens, and refreshes itself. Token numbers and first initials only — never full names."],
  ["clock", "Honest wait estimates", "TokenTurn learns how long consultations of each visit type really take in your clinic, and estimates each patient's wait from that."],
  ["alert", "Urgent-priority suggestions", "Red-flag words like chest pain or breathing trouble suggest urgent priority straight away. Your staff always make the final call."],
  ["stethoscope", "Doctor view", "The doctor sees the current patient, the reason for the visit, and today's queue, then calls the next token when ready."],
  ["moon", "End-of-day summary", "Patients seen, average wait, peak hour and no-shows, written as a short readable summary for the clinic owner."],
];

const steps = [
  ["Reception adds the patient", "Name, reason for visit, visit type. It takes a few seconds at the desk."],
  ["The patient gets a token", "TokenTurn issues the next token number, for example A-014, with an estimated wait."],
  ["The screen shows the queue", "The waiting-room display shows who is being seen now and who is next. No names are shouted."],
  ["The doctor calls the next token", "One click calls the next patient in order, the screen updates, and the visit is completed with notes."],
];

export default function Home() {
  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="eyebrow">For small clinics with walk-in patients</p>
          <h1>A simple token queue for small clinics</h1>
          <p className="lead">{PURPOSE}</p>
          <div className="hero-cta">
            <Link className="btn btn-amber" href="/signup">Create your clinic free</Link>
            <Link className="btn btn-ghost" href="/login">Try the demo clinic</Link>
          </div>
          <p className="hint">Free plan, no card needed. The demo login details are on the login page.</p>
          <ul className="who-list" aria-label="Who TokenTurn is for">
            <li>General practice</li>
            <li>Dental clinics</li>
            <li>Physiotherapy</li>
            <li>Any small clinic with walk-ins</li>
          </ul>
        </div>
        <div className="queue-preview" aria-label="Example waiting-room screen">
          <p className="eyebrow" style={{ color: "#f5b942" }}>Now serving</p>
          <div className="now">A-011</div>
          <p>Please proceed to the doctor&rsquo;s room.</p>
          <div className="queue-row"><span><strong>A-012</strong> · S.</span><span>Next</span><span>~6 min</span></div>
          <div className="queue-row"><span><strong>A-013</strong> · H.</span><span>Lab review</span><span>~12 min</span></div>
          <div className="queue-row"><span><strong>A-014</strong> · F.</span><span>General visit</span><span>~18 min</span></div>
          <p className="hint" style={{ color: "#bfe3da", marginTop: 14 }}>
            Example screen. <Link href="/display" style={{ color: "#f5b942" }}>Open the live display page</Link>
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="how-heading">
        <p className="eyebrow">How it works</p>
        <h2 id="how-heading">From the door to the doctor, in four steps</h2>
        <div className="steps">
          {steps.map(([title, text], i) => (
            <article className="card" key={title}>
              <div className="step-num" aria-hidden="true">{i + 1}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <div className="ticket" style={{ marginTop: 30, padding: "8px 30px 14px" }}>
          <h3 style={{ marginBottom: 0 }}>One patient, start to finish</h3>
          <p className="hint" style={{ marginTop: 4 }}>A worked example of a normal morning visit.</p>
          <ol className="example-timeline">
            <li>
              <span className="example-time">9:05</span>
              <span>Fatima arrives at reception with a sore throat. The receptionist adds her name and reason for visit.</span>
            </li>
            <li>
              <span className="example-time">9:05</span>
              <span>She gets token <span className="token-chip">A-014</span> and is told the wait is about 18 minutes.</span>
            </li>
            <li>
              <span className="example-time">9:06</span>
              <span>The waiting-room screen shows <strong className="num">A-011</strong> now serving, with A-012, A-013 and A-014 next in line. Fatima can see exactly where she stands.</span>
            </li>
            <li>
              <span className="example-time">9:23</span>
              <span>The doctor finishes with A-013 and calls the next token. The screen updates to <strong className="num">A-014</strong> and Fatima goes in — no name shouted across the room.</span>
            </li>
          </ol>
        </div>
        <p style={{ marginTop: 26 }}>
          <Link className="btn btn-ghost" href="/how-it-works">See how it works in detail</Link>
        </p>
      </section>

      <section className="section" aria-labelledby="features-heading">
        <p className="eyebrow">Features</p>
        <h2 id="features-heading">What your reception desk gets</h2>
        <div className="grid-3">
          {features.map(([icon, title, text]) => (
            <article className="card feature-card" key={title}>
              <div className="feature-icon"><Icon name={icon} size={26} /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <p style={{ marginTop: 26 }}>
          <Link className="btn btn-ghost" href="/features">Explore all features</Link>
        </p>
      </section>

      <section className="section" aria-labelledby="pricing-heading">
        <p className="eyebrow">Pricing</p>
        <h2 id="pricing-heading">Start free, upgrade when the queue grows</h2>
        <div className="pricing-grid">
          {PLANS_DISPLAY.map((p) => (
            <article className={`card${p.featured ? " plan-featured" : ""}`} key={p.id}>
              {p.featured && <span className="plan-flag">Most popular</span>}
              <h3 style={{ marginTop: 0 }}>{p.name}</h3>
              <p className="price-amount">${p.priceUSD}<small>{p.priceUSD ? " / month (USD)" : " forever"}</small></p>
              <p>{p.tagline}</p>
              <Link className={`btn ${p.featured ? "btn-amber" : "btn-ghost"}`} href="/pricing">
                {p.priceUSD ? `See ${p.name} details` : "Start free"}
              </Link>
            </article>
          ))}
        </div>
        <p className="hint" style={{ marginTop: 16 }}>
          Paid plans are billed monthly through Paddle and renew automatically until you cancel. Cancel anytime.
        </p>
      </section>

      <section className="section" aria-labelledby="faq-heading">
        <p className="eyebrow">Questions</p>
        <h2 id="faq-heading">Common questions</h2>
        <div className="faq-list">
          {FAQS.slice(0, 4).map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <p style={{ marginTop: 24 }}>
          <Link className="btn btn-ghost" href="/faq">Read all questions and answers</Link>
        </p>
      </section>


      <section className="section" aria-labelledby="guides-heading">
        <p className="eyebrow">Guides for clinic teams</p>
        <h2 id="guides-heading">Run a calmer clinic, with or without us</h2>
        <p className="lead">
          Practical, no-jargon guides on token systems, paper registers, waiting times and walk-in
          queues — written for receptionists, doctors and clinic owners.
        </p>
        <GuideCards headingLevel={3} />
        <p style={{ marginTop: 24 }}>
          <Link className="btn btn-ghost" href="/blog">Browse all guides</Link>
        </p>
      </section>

      <section className="section" aria-labelledby="software-only-heading">
        <h2 id="software-only-heading">Software only — no medical services</h2>
        <p className="lead">
          TokenTurn is queue-management software. We do not provide medical advice, diagnosis,
          treatment, or any healthcare or professional service, and we are not a clinic or
          healthcare provider. Clinics use TokenTurn only to organise their walk-in queue;
          all care decisions remain with the clinic and its qualified staff.
        </p>
      </section>

      <section className="section" aria-labelledby="cta-heading">
        <div className="cta-band">
          <div>
            <h2 id="cta-heading">Give your waiting room a fair queue</h2>
            <p>Create your clinic free, add your team, and put the display page on any screen with a browser.</p>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn btn-amber" href="/signup">Create your clinic free</Link>
            <Link className="btn btn-ghost" href="/login" style={{ color: "#fff", borderColor: "rgba(255,255,255,.5)" }}>Try the demo</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
