import Link from "next/link";

export const metadata = {
  title: "About",
  description: "TokenTurn is a simple token queue for small clinics, built by Ali Ashhad. Why it exists, how it is built, and what it deliberately does not do.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website", url: "https://tokenturn.vercel.app/about", siteName: "TokenTurn",
    title: "About TokenTurn",
    description: "A simple token queue for small clinics, built by Ali Ashhad.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
};

export default function About() {
  return (
    <div className="wrap section">
      <p className="eyebrow">About TokenTurn</p>
      <h1>A notebook queue is not fair. A visible one is.</h1>
      <p className="lead">
        In many small clinics the queue lives in a notebook and in the receptionist&rsquo;s memory. Patients
        ask &ldquo;how long more?&rdquo; again and again, urgent cases wait behind routine ones, and nobody
        can see who is next. TokenTurn exists to fix exactly that — and nothing more.
      </p>
      <div className="grid-2" style={{ marginTop: 30 }}>
        <article className="card">
          <h2 style={{ fontSize: "1.35rem", marginTop: 0 }}>What TokenTurn does</h2>
          <p>
            TokenTurn gives small clinics a simple token queue: reception adds walk-in patients, each gets a
            token number, the doctor calls them in order, and the waiting-room screen shows whose turn it is —
            so nobody has to shout names or guess how long the wait is. Wait estimates come from your
            clinic&rsquo;s real consultation times, and red-flag symptoms suggest urgent priority while your
            staff keep the final say.
          </p>
        </article>
        <article className="card">
          <h2 style={{ fontSize: "1.35rem", marginTop: 0 }}>What it does not do</h2>
          <p>
            TokenTurn is not a hospital system, not a medical-records system, and not an appointment
            platform. It does not diagnose anything, and its triage suggestions never replace your
            staff&rsquo;s judgement. Keeping the scope small is deliberate: a queue tool your receptionist
            can learn in minutes and trust on a busy Monday morning.
          </p>
        </article>
        <article className="card">
          <h2 style={{ fontSize: "1.35rem", marginTop: 0 }}>Who built it</h2>
          <p>
            TokenTurn is built and maintained by{" "}
            <a href="https://github.com/AliAshad11">Ali Ashhad</a>, a full-stack web developer. It is open
            source under the MIT license — you can read the code, report issues, or contribute on{" "}
            <a href="https://github.com/AliAshad11/tokenturn">GitHub</a>. Paid plans (Pro and Clinic Plus)
            exist to cover hosting and continued development; the Free plan runs the full queue for a single
            small clinic.
          </p>
        </article>
        <article className="card">
          <h2 style={{ fontSize: "1.35rem", marginTop: 0 }}>How we handle your data</h2>
          <p>
            The public waiting-room screen shows token numbers and first initials only. Passwords are hashed,
            sessions are signed, and staff roles are enforced on the server. Payments are handled by Paddle,
            our merchant of record, so card details never touch TokenTurn. The details are in the{" "}
            <Link href="/privacy">privacy policy</Link>.
          </p>
        </article>
      </div>
      <p style={{ marginTop: 30, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link className="btn btn-amber" href="/signup">Create your clinic free</Link>
        <Link className="btn btn-ghost" href="/contact">Talk to us</Link>
        <a className="btn btn-ghost" href="https://github.com/AliAshad11/tokenturn">View on GitHub</a>
      </p>
    </div>
  );
}
