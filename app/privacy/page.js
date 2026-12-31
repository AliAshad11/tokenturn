import Link from "next/link";

export const metadata = {
  title: "Privacy Policy",
  description: "How TokenTurn handles clinic and patient data: privacy-safe waiting-room display, hashed passwords, Paddle payments, no selling data, no advertising trackers.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website", url: "https://tokenturn.vercel.app/privacy", siteName: "TokenTurn",
    title: "TokenTurn Privacy Policy",
    description: "What TokenTurn stores, what the public screen shows, and how payments are handled by Paddle.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
};

export default function Privacy() {
  return (
    <div className="wrap section prose">
      <p className="eyebrow">Privacy Policy</p>
      <h1>Your patients&rsquo; privacy comes first</h1>
      <p className="updated">Last updated: 1 January 2027</p>
      <p className="lead">
        TokenTurn is a token queue for small clinics. This policy explains what data we store, what the
        public waiting-room screen shows, and who else processes data on our behalf.
      </p>

      <h2>What we store</h2>
      <ul>
        <li><strong>Clinic and team accounts:</strong> clinic name, and for each team member their name, email address, role (admin, receptionist or doctor) and a hashed password. Passwords are stored only as salted hashes — never in plain text.</li>
        <li><strong>Queue entries:</strong> patient name, optional phone number, reason for visit, visit type, token number, priority, timestamps, status and any visit notes your staff add.</li>
        <li><strong>Billing records:</strong> your clinic&rsquo;s plan and subscription status, and payment event records received from Paddle. We do not store card numbers or bank details — see &ldquo;Payments&rdquo; below.</li>
        <li><strong>Contact messages:</strong> the name, email, subject and message you send through the contact form.</li>
        <li><strong>Technical logs:</strong> basic server and email-delivery logs needed to run and secure the service.</li>
      </ul>

      <h2>What the public sees</h2>
      <p>
        The waiting-room display shows token numbers and first initials only. Full names, phone numbers and
        reasons for visit are never shown publicly and require a staff login. Anyone with the display link
        can see the token board, so treat the link like a screen in your waiting room — because that is
        what it is for.
      </p>

      <h2>Access control and security</h2>
      <p>
        Admins, receptionists and doctors see only what their role allows, enforced on the server. Sessions
        use signed, HttpOnly cookies. Password-reset links are single-use and time-limited. No system is
        perfectly secure, but we keep the data we hold small and the access rules strict.
      </p>

      <h2>Payments (Paddle)</h2>
      <p>
        Paid subscriptions are sold through <strong>Paddle</strong>, our merchant of record. When you
        subscribe, you enter payment details on Paddle&rsquo;s hosted checkout; Paddle processes the
        payment, issues receipts, and handles taxes. Paddle shares with us the information needed to
        activate and manage your subscription (such as plan, status and transaction identifiers). Your card
        details are handled by Paddle under its own privacy policy and never reach TokenTurn&rsquo;s servers.
      </p>

      <h2>Hosting and service providers</h2>
      <p>
        TokenTurn runs on Vercel, and production data is stored in Vercel Blob. We use an email provider to
        send account emails such as password resets. These providers process data only to provide their
        service to us. We do not sell personal data, run advertising trackers, or share clinic data with
        third parties for marketing.
      </p>

      <h2>Demo data</h2>
      <p>
        The seeded demo clinic contains invented sample patients so you can explore safely. Never enter real
        patient data into the demo accounts — anyone can log in to them.
      </p>

      <h2>Your control over your data</h2>
      <p>
        Clinic admins can edit or delete queue entries and team members at any time. If you want your clinic
        account and its data deleted, or a copy of your data, contact us and we will help. Cancelling a paid
        subscription does not delete your clinic data; your clinic simply returns to the Free plan.
      </p>

      <h2>Children</h2>
      <p>
        TokenTurn accounts are for clinic staff. Patients, including children, do not create accounts; any
        patient information in the queue is entered by your clinic staff, and your clinic is responsible for
        having a lawful basis to record it.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If we change this policy in a material way, we will update the date above and note the change on
        this page. Questions? Ask via the <Link href="/contact">contact page</Link>. See also our{" "}
        <Link href="/terms">terms of service</Link> and <Link href="/refund-policy">refund policy</Link>.
      </p>
    </div>
  );
}
