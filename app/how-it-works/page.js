import Link from "next/link";

export const metadata = {
  title: "How TokenTurn Works",
  description: "How TokenTurn runs a small clinic queue: reception adds walk-in patients, each gets a token number, the doctor calls them in order, and the waiting-room screen shows whose turn it is.",
  alternates: { canonical: "/how-it-works" },
  openGraph: {
    type: "website", url: "https://tokenturn.vercel.app/how-it-works", siteName: "TokenTurn",
    title: "How TokenTurn Works",
    description: "Reception adds walk-ins, each patient gets a token, the doctor calls them in order, and the waiting-room screen shows whose turn it is.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
};

const steps = [
  ["1. Create your clinic and add your team",
   "Sign up free and you become the clinic admin. Add receptionists and doctors with their own logins from Settings, so everyone sees only what their role allows."],
  ["2. Reception adds each walk-in",
   "When a patient arrives, reception enters their name, reason for visit and visit type. If the reason contains red-flag words like chest pain or breathing trouble, TokenTurn suggests urgent priority — staff can accept or override it."],
  ["3. The patient gets a token and a wait estimate",
   "TokenTurn issues the next token number (for example A-014) and estimates the wait from how long consultations of that visit type really take in your clinic. Reception tells the patient their token and roughly how long the wait is."],
  ["4. The waiting-room screen shows the queue",
   "The display page shows the token being served now and the next tokens in line. It refreshes itself, and it only ever shows token numbers and first initials — never full names or reasons for visit."],
  ["5. The doctor calls the next patient",
   "From the doctor view, one click calls the next token in order. The screen updates immediately, so the patient knows it is their turn without anyone shouting their name."],
  ["6. Complete the visit, review the day",
   "The doctor adds visit notes and completes the visit; the next token moves up. No-shows can be marked so the queue never stalls. At closing time, the end-of-day summary shows patients seen, average wait, peak hour and no-shows."],
];

export default function HowItWorks() {
  return (
    <div className="wrap section">
      <p className="eyebrow">How it works</p>
      <h1>A fair queue everyone can see</h1>
      <p className="lead">
        TokenTurn gives small clinics a simple token queue: reception adds walk-in patients, each gets a
        token number, the doctor calls them in order, and the waiting-room screen shows whose turn it is —
        so nobody has to shout names or guess how long the wait is.
      </p>

      <div className="grid-2" style={{ marginTop: 34 }}>
        {steps.map(([title, text]) => (
          <article className="card" key={title}>
            <h2 style={{ fontSize: "1.3rem", marginTop: 0 }}>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </div>

      <section className="section" aria-labelledby="example-heading" style={{ paddingBottom: 0 }}>
        <p className="eyebrow">Worked example</p>
        <h2 id="example-heading">Fatima&rsquo;s visit, minute by minute</h2>
        <div className="ticket" style={{ padding: "8px 30px 14px", maxWidth: 820 }}>
          <ol className="example-timeline">
            <li>
              <span className="example-time">9:05</span>
              <span>Fatima arrives at reception with a sore throat. The receptionist adds her name and reason for visit — it takes a few seconds.</span>
            </li>
            <li>
              <span className="example-time">9:05</span>
              <span>TokenTurn gives her token <span className="token-chip">A-014</span>. Based on this clinic&rsquo;s real consultation times, her estimated wait is about 18 minutes, and reception tells her so.</span>
            </li>
            <li>
              <span className="example-time">9:06</span>
              <span>She sits down. The waiting-room screen shows <strong className="num">A-011</strong> now serving, then A-012 and A-013 ahead of her. She does not need to ask anyone how long it will be.</span>
            </li>
            <li>
              <span className="example-time">9:14</span>
              <span>A-012 is called. Fatima&rsquo;s estimate updates to about 9 minutes. If an urgent patient arrived, staff could move them ahead openly, and the screen would show the new order.</span>
            </li>
            <li>
              <span className="example-time">9:23</span>
              <span>The doctor calls the next token and the screen switches to <strong className="num">A-014</strong>. Fatima goes in, 18 minutes after she arrived — close to the estimate she was given.</span>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="display-heading" style={{ paddingBottom: 0 }}>
        <p className="eyebrow">The waiting-room display</p>
        <h2 id="display-heading">Any screen with a browser</h2>
        <div className="grid-2">
          <article className="card">
            <h3 style={{ marginTop: 0 }}>What it shows</h3>
            <ul>
              <li>The token being served now, in very large type</li>
              <li>The next tokens in line, with estimated waits</li>
              <li>First initials only — never full names, phone numbers or reasons for visit</li>
              <li>Automatic refresh, so staff never touch it during the day</li>
            </ul>
          </article>
          <article className="card">
            <h3 style={{ marginTop: 0 }}>What you need</h3>
            <p>
              A TV with a browser, a tablet, a spare monitor, or even a phone on a stand. Open the
              display page, make it full screen, and leave it running. There is nothing to install and
              no special hardware to buy. Patients need no app and no account — they just watch for
              their token.
            </p>
            <p><Link className="btn btn-ghost" href="/display">Open the display page</Link></p>
          </article>
        </div>
      </section>

      <section className="section" aria-labelledby="roles-heading" style={{ paddingBottom: 0 }}>
        <p className="eyebrow">Roles</p>
        <h2 id="roles-heading">The right screen for each person</h2>
        <div className="grid-3">
          <article className="card">
            <h3 style={{ marginTop: 0 }}>Admin</h3>
            <p>Runs the clinic: team members, clinic settings, billing, analytics and the end-of-day summary.</p>
          </article>
          <article className="card">
            <h3 style={{ marginTop: 0 }}>Receptionist</h3>
            <p>Adds walk-in patients, issues tokens, adjusts priorities, marks no-shows and keeps the queue moving.</p>
          </article>
          <article className="card">
            <h3 style={{ marginTop: 0 }}>Doctor</h3>
            <p>Sees the current patient and reason for visit, calls the next token, adds visit notes and completes visits.</p>
          </article>
        </div>
        <p style={{ marginTop: 30, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link className="btn btn-amber" href="/signup">Create your clinic free</Link>
          <Link className="btn btn-ghost" href="/login">Try the demo clinic</Link>
          <Link className="btn btn-ghost" href="/faq">Read the FAQ</Link>
        </p>
      </section>
    </div>
  );
}
