// Single source of truth for subscription plans. Prices are USD per month,
// charged through Paddle (see lib/paddle.js); adjust display prices here only.
export const PLANS = [
  {
    id: "free", name: "Free", priceUSD: 0, currency: "USD", interval: "month",
    features: ["1 clinic with token queue", "Waiting-room display screen", "Wait prediction & queue priority flags", "End-of-day summary"],
  },
  {
    id: "pro", name: "Pro", priceUSD: 9, currency: "USD", interval: "month",
    features: ["Everything in Free", "Unlimited team members", "Analytics: peak hours, no-show rate, per-doctor stats", "Notification centre", "Priority support"],
  },
  {
    id: "clinic-plus", name: "Clinic Plus", priceUSD: 19, currency: "USD", interval: "month",
    features: ["Everything in Pro", "Priority support with setup help"],
    comingSoon: ["Multiple branches", "Custom display branding", "Advanced reports"],
  },
];

export const PLAN_IDS = PLANS.map((p) => p.id);
export const PAID_PLAN_IDS = PLANS.filter((p) => p.priceUSD > 0).map((p) => p.id);
export function planById(id) {
  return PLANS.find((p) => p.id === id) || null;
}
export function formatUSD(amount) {
  const n = Number(amount || 0);
  return `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
}
