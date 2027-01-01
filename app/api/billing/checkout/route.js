import { json, fail, body, requireRole } from "@/lib/api";
import { paddleConfigured, createCheckout, PaddleError } from "@/lib/paddle";
import { PAID_PLAN_IDS } from "@/lib/plans";

// Clinic admin starts a Paddle subscription checkout. Returns { url } to
// redirect the admin to; the plan activates via the Paddle webhook.
export async function POST(req) {
  const auth = await requireRole(req, ["admin"]);
  if (auth.error) return auth.error;
  const b = await body(req);
  if (!PAID_PLAN_IDS.includes(b.plan)) return fail("Choose a paid plan to subscribe.", 422);
  if (!paddleConfigured()) {
    return json({ configured: false, error: "Checkout is being set up — contact us to subscribe." }, 503);
  }
  const clinic = auth.db.clinics.find((c) => c.id === auth.user.clinicId);
  if (!clinic) return fail("Clinic not found.", 404);
  try {
    const { url, transactionId } = await createCheckout({ clinic, plan: b.plan, user: auth.user });
    return json({ configured: true, url, transactionId, clientToken: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || null });
  } catch (e) {
    if (e instanceof PaddleError) return json({ configured: e.code !== "not_configured", error: e.message }, e.status);
    return fail("Could not start checkout. Please try again.", 502);
  }
}
