import { json, requireRole } from "@/lib/api";
import { paddleConfigured } from "@/lib/paddle";
import { PLANS } from "@/lib/plans";
import { isPlatformAdmin } from "@/lib/admin";

// Billing state for the signed-in user's clinic (any role can read).
export async function GET(req) {
  const auth = await requireRole(req);
  if (auth.error) return auth.error;
  const clinic = auth.db.clinics.find((c) => c.id === auth.user.clinicId) || null;
  return json({
    configured: paddleConfigured(),
    plan: clinic?.plan || "free",
    subscriptionStatus: clinic?.subscriptionStatus || null,
    cancelAtPeriodEnd: Boolean(clinic?.cancelAtPeriodEnd),
    paddleSubscriptionId: Boolean(clinic?.paddleSubscriptionId),
    hasPaddleSubscription: Boolean(clinic?.paddleSubscriptionId),
    hasPaddleCustomer: Boolean(clinic?.paddleCustomerId),
    isPlatformAdmin: isPlatformAdmin(auth.user),
    plans: PLANS,
  });
}
