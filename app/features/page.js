import Link from "next/link";
import Icon from "@/components/Icons";

export const metadata = {
  title: "Features",
  description: "TokenTurn features for small clinics: token numbers for walk-ins, waiting-room display, wait estimates, urgent-priority suggestions, staff roles, analytics and end-of-day summaries.",
  alternates: { canonical: "/features" },
  openGraph: {
    type: "website", url: "https://tokenturn.vercel.app/features", siteName: "TokenTurn",
    title: "TokenTurn Features",
    description: "Tokens, waiting-room display, wait estimates, urgent-priority suggestions, roles and summaries for small clinics.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
};

const groups = [
  ["ticket", "Reception desk", [
    "Add a walk-in patient in seconds and issue the next token number",
    "Search and filter the queue by name, token, status or priority",
    "Edit an entry, change its priority, mark a no-show, or remove it",
    "Urgent patients move ahead in the open, where everyone can see the order",
  ]],
  ["monitor", "Waiting-room display", [
    "Now-serving and next tokens in large, readable type",
    "Token numbers and first initials only — never full names",
    "Refreshes itself; runs on any TV, tablet or monitor with a browser",
    "Patients need no app, account or login",
  ]],
  ["clock", "Wait estimates and triage suggestions", [
    "Estimated waits from your clinic's real consultation times, by visit type",
    "Red-flag keywords (chest pain, breathing trouble) suggest urgent priority",
    "Every suggestion explains itself, and staff can always override it",
    "Transparent rules you can read — no black-box claims",
  ]],
  ["stethoscope", "Doctor and team", [
    "Doctor view: current patient, reason for visit, today's queue and visit notes",
    "Roles for admin, receptionist and doctor, enforced on the server",
    "Admin manages team members and clinic settings",
    "Notification centre for urgent patients and long queues (Pro and Clinic Plus)",
  ]],
  ["chart", "Summaries and analytics", [
    "End-of-day summary: patients seen, average wait, peak hour, no-shows",
    "Analytics for admins: patients today and this week, no-show rate, peak hours (Pro and Clinic Plus)",
    "Per-doctor and per-visit-type breakdowns to plan staffing",
  ]],
  ["bell", "Accounts and billing", [
    "Free plan for one clinic with up to 3 team members",
    "Pro and Clinic Plus billed monthly in USD through Paddle, our merchant of record",
    "Cancel anytime from the billing portal; see the refund policy",
    "Passwords hashed, sessions signed, roles checked on every request",
  ]],
];

export default function Features() {
  return (
    <div className="wrap section">
      <p className="eyebrow">Features</p>
      <h1>Everything the queue needs, nothing it doesn&rsquo;t</h1>
      <p className="lead">
        TokenTurn does one job well: reception adds walk-in patients, each gets a token number, the doctor
        calls them in order, and the waiting-room screen shows whose turn it is. These are the features
        that support that job — all of them are in the product today.
      </p>
      <div className="grid-2" style={{ marginTop: 32 }}>
        {groups.map(([icon, title, items]) => (
          <article className="card" key={title}>
            <div className="feature-icon"><Icon name={icon} size={26} /></div>
            <h2 style={{ fontSize: "1.35rem" }}>{title}</h2>
            <ul>
              {items.map((i) => <li key={i} style={{ marginBottom: 9 }}>{i}</li>)}
            </ul>
          </article>
        ))}
      </div>
      <p className="hint" style={{ marginTop: 22 }}>
        Planned for Clinic Plus, not available yet: multiple branches, custom display branding and advanced reports.
        We list them as coming soon on the <Link href="/pricing">pricing page</Link> rather than pretending they exist.
      </p>
      <p style={{ marginTop: 26, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link className="btn btn-amber" href="/signup">Start free today</Link>
        <Link className="btn btn-ghost" href="/how-it-works">See how it works</Link>
      </p>
    </div>
  );
}
