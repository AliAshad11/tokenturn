import { json, requireRole } from "@/lib/api";
import { paymentInfo, isPlatformAdmin } from "@/lib/payments";
import { PLANS } from "@/lib/plans";

// Bank/JazzCash details come from server env vars only (docs/PAYMENTS.md).
// Shown to logged-in clinic admins so they can pay; never hardcoded.
export async function GET(req) {
  const auth = await requireRole(req, ["admin"]);
  if (auth.error) return auth.error;
  return json({
    ...paymentInfo(),
    plans: PLANS,
    isPlatformAdmin: isPlatformAdmin(auth.user),
  });
}
