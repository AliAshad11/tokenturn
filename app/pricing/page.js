import PricingPlans from "@/components/PricingPlans";

export const metadata = {
  title: "Pricing",
  description: "TokenTurn pricing: Free $0, Pro $9/month and Clinic Plus $19/month (USD) for small clinic token queues. Billed through Paddle, cancel anytime, 14-day goodwill refund on your first subscription.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    type: "website", url: "https://tokenturn.vercel.app/pricing", siteName: "TokenTurn",
    title: "TokenTurn Pricing",
    description: "Free $0, Pro $9/month, Clinic Plus $19/month (USD). Billed through Paddle, cancel anytime.",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "TokenTurn waiting-room queue board" }],
  },
};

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
      <PricingPlans />
    </div>
  );
}
