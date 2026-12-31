import { json, fail, requireRole } from "@/lib/api";
import { paddleConfigured, createPortalSession, PaddleError } from "@/lib/paddle";

// Clinic admin opens the Paddle customer portal (manage/cancel subscription).
export async function POST(req) {
  const auth = await requireRole(req, ["admin"]);
  if (auth.error) return auth.error;
  const clinic = auth.db.clinics.find((c) => c.id === auth.user.clinicId);
  if (!clinic) return fail("Clinic not found.", 404);
  if (!paddleConfigured() || !clinic.paddleCustomerId) {
    return json({ configured: paddleConfigured(), error: "Subscription management is being set up — contact us to manage your subscription." }, 503);
  }
  try {
    const { url } = await createPortalSession({ customerId: clinic.paddleCustomerId, subscriptionId: clinic.paddleSubscriptionId });
    return json({ configured: true, url });
  } catch (e) {
    if (e instanceof PaddleError) return json({ configured: true, error: e.message }, e.status);
    return fail("Could not open subscription management. Please try again.", 502);
  }
}
