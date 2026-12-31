// Single source of truth for subscription plans and prices (PKR / month).
// Prices are display + payment-request amounts; adjust here only.
export const PLANS = [
  { id: "free", name: "Free", pricePKR: 0, features: ["1 clinic, up to 3 team members", "Token queue + waiting-room display", "Wait prediction & triage suggestions", "End-of-day summary"] },
  { id: "pro", name: "Pro", pricePKR: 2500, features: ["Unlimited team members", "Analytics: peak hours, no-show rate, per-doctor stats", "Notification centre", "Priority support"] },
  { id: "clinic-plus", name: "Clinic Plus", pricePKR: 5000, features: ["Everything in Pro", "Highest queue capacity for busy clinics", "Priority support with setup help"], comingSoon: ["Multiple branches", "Custom display branding", "Advanced reports"] },
];

export const PLAN_IDS = PLANS.map((p) => p.id);
export function planById(id) {
  return PLANS.find((p) => p.id === id) || null;
}
export function formatPKR(amount) {
  return `Rs ${Number(amount || 0).toLocaleString("en-PK")}`;
}
