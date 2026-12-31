import { json, requireRole } from "@/lib/api";
import { isPlatformAdmin, publicPaymentRequest } from "@/lib/payments";

// Platform admin (PLATFORM_ADMIN_EMAIL) sees every clinic's requests;
// a clinic admin sees only their own clinic's.
export async function GET(req) {
  const auth = await requireRole(req, ["admin"]);
  if (auth.error) return auth.error;
  const platform = isPlatformAdmin(auth.user);
  const clinicName = (id) => auth.db.clinics.find((c) => c.id === id)?.name || "Unknown clinic";
  const requests = (auth.db.paymentRequests || [])
    .filter((r) => platform || r.clinicId === auth.user.clinicId)
    .map((r) => publicPaymentRequest(r, platform ? clinicName(r.clinicId) : undefined));
  return json({ requests, isPlatformAdmin: platform });
}
