import Link from "next/link";

export const metadata = {
  title: "Terms of Service",
  description: "TokenTurn terms of service: accounts and roles, acceptable use, plans and Paddle billing, auto-renewal, cancellation, availability and liability.",
  alternates: { canonical: "/terms" },
  openGraph: {
    type: "website", url: "https://tokenturn.vercel.app/terms", siteName: "TokenTurn",
    title: "TokenTurn Terms of Service",
    description: "Accounts, acceptable use, plans, Paddle billing, auto-renewal and cancellation.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
};

export default function Terms() {
  return (
    <div className="wrap section prose">
      <p className="eyebrow">Terms of Service</p>
      <h1>Terms of service</h1>
      <p className="updated">Last updated: 1 January 2027</p>
      <p className="lead">
        These terms govern your use of TokenTurn, a simple token queue for small clinics operated by Ali
        Ashhad. By creating a clinic account or using the service, you agree to them.
      </p>

      <h2>1. The service</h2>
      <p>
        TokenTurn lets clinic staff add walk-in patients to a queue, issue token numbers, call patients in
        order, and show the queue on a waiting-room display, with wait estimates, urgent-priority
        suggestions, summaries and (on paid plans) analytics and notifications. TokenTurn is a queue
        management tool. It is not a medical device, does not diagnose or treat anyone, and its priority
        suggestions never replace your staff&rsquo;s clinical judgement.
      </p>

      <h2>2. Accounts and roles</h2>
      <ul>
        <li>The person who creates a clinic becomes its admin and is responsible for the clinic&rsquo;s account, team members and billing.</li>
        <li>Each team member must use their own login. Keep passwords confidential; you are responsible for activity under your accounts.</li>
        <li>Provide accurate information when signing up, and keep your admin email address up to date — password resets and billing notices go there.</li>
        <li>The demo clinic is for evaluation only. Do not enter real patient data into demo accounts.</li>
      </ul>

      <h2>3. Your data and responsibilities</h2>
      <p>
        Your clinic owns its data. You are responsible for having a lawful basis to record patient
        information, for the accuracy of what your staff enter, and for how the waiting-room display is used
        in your premises. How we handle data is described in the{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2>4. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>use TokenTurn for unlawful purposes, or to record data you have no right to record;</li>
        <li>attempt to access another clinic&rsquo;s data, probe or disrupt the service, or bypass plan limits;</li>
        <li>send spam or abusive content through the contact form or any messaging feature;</li>
        <li>resell the hosted service as your own. (The open-source code is available under the MIT license on GitHub; these terms cover the hosted service.)</li>
      </ul>
      <p>We may suspend or disable accounts that break these rules, and will tell the clinic admin why where practical.</p>

      <h2>5. Plans, billing and Paddle</h2>
      <ul>
        <li><strong>Free</strong> is $0. <strong>Pro</strong> is $9 per month and <strong>Clinic Plus</strong> is $19 per month, in USD. Taxes may apply depending on your country and are shown at checkout.</li>
        <li>Paid subscriptions are sold through <strong>Paddle</strong>, our merchant of record. Paddle processes payment, issues receipts and handles taxes; its terms also apply to the purchase. TokenTurn never receives your card details.</li>
        <li><strong>Auto-renewal:</strong> paid plans renew automatically each month at the then-current price until you cancel. We will give reasonable notice of price changes before they apply to your renewal.</li>
        <li><strong>Cancellation:</strong> you can cancel anytime from the billing portal on the <Link href="/pricing">pricing page</Link>. Your plan stays active until the end of the paid month, then returns to Free. Cancelling does not delete your clinic data.</li>
        <li><strong>Refunds</strong> are covered by the <Link href="/refund-policy">refund policy</Link>, including a 14-day goodwill refund on your first subscription payment.</li>
        <li>If a renewal payment fails, Paddle will retry and notify you; if payment is not completed, the clinic may be moved back to the Free plan.</li>
      </ul>

      <h2>6. Availability and changes</h2>
      <p>
        We work to keep TokenTurn available and improving, but the service is provided &ldquo;as is&rdquo;
        without a guaranteed uptime level. We may add, change or remove features; features labelled
        &ldquo;coming soon&rdquo; are not part of any plan until released. Keep a paper fallback for your
        queue, as you would for any clinic system.
      </p>

      <h2>7. Liability</h2>
      <p>
        To the maximum extent permitted by law, TokenTurn and its operator are not liable for indirect or
        consequential losses arising from use of the service, and total liability is limited to the amount
        you paid for the service in the 12 months before the claim. Nothing in these terms limits liability
        that cannot be limited by law. Clinical decisions remain your clinic&rsquo;s responsibility at all
        times.
      </p>

      <h2>8. Termination</h2>
      <p>
        You may stop using TokenTurn at any time and ask us to delete your clinic account via the{" "}
        <Link href="/contact">contact page</Link>. We may terminate or suspend access for material breach of
        these terms. Sections on data, liability and billing for amounts already due survive termination.
      </p>

      <h2>9. Changes to these terms</h2>
      <p>
        If we change these terms materially, we will update the date above and give reasonable notice (for
        example by email to clinic admins) before the change applies. Continuing to use TokenTurn after a
        change takes effect means you accept the updated terms. Questions?{" "}
        <Link href="/contact">Contact us</Link>.
      </p>
    </div>
  );
}
