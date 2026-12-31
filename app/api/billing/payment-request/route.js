import { mutate, notify } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { createPaymentRequest, publicPaymentRequest } from "@/lib/payments";
import { formatPKR, planById } from "@/lib/plans";

// Clinic admin submits proof of a direct bank/JazzCash transfer.
// Amount is taken from the plan price server-side, never from the client.
export async function POST(req) {
  const auth = await requireRole(req, ["admin"]);
  if (auth.error) return auth.error;
  const b = await body(req);
  const result = await mutate((db) => {
    const r = createPaymentRequest(db, { clinicId: auth.user.clinicId, submittedBy: auth.user.email, body: b });
    if (r.request) {
      const clinic = db.clinics.find((c) => c.id === auth.user.clinicId);
      notify(db, auth.user.clinicId, "billing", "Payment submitted for verification",
        `${formatPKR(r.request.amount)} for the ${planById(r.request.plan)?.name} plan via ${r.request.method === "jazzcash" ? "JazzCash" : "bank transfer"} (transaction ${r.request.transactionId}) is pending verification. ${clinic?.name || "Your clinic"} will be notified once it is approved.`);
    }
    return r;
  });
  if (result.error) return fail(result.error, result.status, result.errors);
  return json({
    request: publicPaymentRequest(result.request),
    message: "Payment proof submitted. We will verify the transfer and activate your plan.",
  }, 201);
}
