import Link from "next/link";

export const metadata = {
  title: "Refund Policy",
  description: "TokenTurn refund policy: 14-day goodwill refund on your first subscription payment, refunds processed through Paddle, how to cancel, and what happens after a refund.",
  alternates: { canonical: "/refund-policy" },
  openGraph: {
    type: "website", url: "https://tokenturn.vercel.app/refund-policy", siteName: "TokenTurn",
    title: "TokenTurn Refund Policy",
    description: "14-day goodwill refund on your first subscription payment, processed through Paddle.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
};

export default function RefundPolicy() {
  return (
    <div className="wrap section prose">
      <p className="eyebrow">Refund Policy</p>
      <h1>Refunds, without the runaround</h1>
      <p className="updated">Last updated: 1 January 2027</p>
      <p className="lead">
        If TokenTurn is not right for your clinic, we would rather refund you than keep your money. Here is
        exactly how refunds work.
      </p>

      <h2>14-day goodwill refund on your first subscription</h2>
      <p>
        If you subscribe to Pro ($9/month) or Clinic Plus ($19/month) and change your mind within{" "}
        <strong>14 days of your first subscription payment</strong>, contact us and we will refund that
        first payment in full — no questions about why, and no requirement to prove a fault. This goodwill
        refund applies once per clinic, to the first paid subscription.
      </p>

      <h2>Refunds are processed through Paddle</h2>
      <p>
        Subscriptions are sold through <strong>Paddle</strong>, our merchant of record, so refunds are
        issued by Paddle back to your original payment method. Once we approve a refund, Paddle processes
        it; how quickly the money appears depends on your bank or card issuer, typically within a few
        business days. We cannot refund to a different card, account or person than the original payment.
      </p>

      <h2>Renewals and later payments</h2>
      <p>
        Because you can cancel anytime and keep access until the end of the paid month, renewal payments
        are generally not refundable after the 14-day first-subscription window. That said, if something
        clearly went wrong — for example a duplicate charge, or a renewal you had already cancelled —{" "}
        <Link href="/contact">contact us</Link> and we will put it right, including refunding where
        appropriate. Nothing in this policy limits any refund rights you have under applicable consumer law
        or Paddle&rsquo;s terms.
      </p>

      <h2>How to request a refund</h2>
      <ol>
        <li>Send a message via the <Link href="/contact">contact page</Link> from (or naming) your clinic admin email address.</li>
        <li>Tell us your clinic name and that you would like a refund under this policy. Including the Paddle receipt or transaction ID helps us find the payment faster, but is not required for the 14-day goodwill refund.</li>
        <li>We will confirm by email and ask Paddle to process the refund.</li>
      </ol>

      <h2>What happens after a refund</h2>
      <p>
        When a subscription payment is refunded, the paid plan ends and your clinic returns to the Free
        plan. Your clinic account, team and queue data are not deleted, and you can subscribe again later if
        you wish. If you only want to stop future renewals, cancelling from the billing portal on the{" "}
        <Link href="/pricing">pricing page</Link> is enough — you keep the paid plan until the end of the
        month you paid for.
      </p>

      <h2>Free plan</h2>
      <p>The Free plan costs $0, so there is nothing to refund. No card is required to use it.</p>

      <p>
        See also the <Link href="/terms">terms of service</Link> and{" "}
        <Link href="/privacy">privacy policy</Link>. Questions about a charge?{" "}
        <Link href="/contact">Contact us</Link> before disputing it with your bank — we can almost always
        resolve it faster.
      </p>
    </div>
  );
}
