import Link from "next/link";
import PricingPlans from "@/components/PricingPlans";
import PaddleInit from "@/components/PaddleInit";
import { PAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(PAGES.pricing);

export default function Pricing() {
  return (
    <div className="wrap section">
      <p className="eyebrow">Pricing</p>
      <h1>Simple pricing for small clinics</h1>
      <p className="lead">
        Start free with the full token queue and waiting-room display. Upgrade for unlimited team members,
        analytics and notifications. Paid plans are billed monthly in USD through Paddle, our merchant of
        record, and renew automatically until you cancel.
      </p>
      <PaddleInit />
      <PricingPlans />
      <p className="hint" style={{ marginTop: 26 }}>
        Still deciding whether a token queue beats your notebook? Our{" "}
        <Link href="/blog/clinic-token-system-vs-paper-register">clinic token system vs paper register</Link>{" "}
        comparison is honest about where paper is still enough, and the{" "}
        <Link href="/blog/clinic-token-system-for-small-clinics">setup guide</Link> shows what switching
        actually involves. More on <Link href="/how-it-works">how TokenTurn works</Link>.
      </p>
    </div>
  );
}
