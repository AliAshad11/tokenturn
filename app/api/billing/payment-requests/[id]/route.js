import { mutate } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { isPlatformAdmin, reviewPaymentRequest, publicPaymentRequest } from "@/lib/payments";

// Only the platform admin (PLATFORM_ADMIN_EMAIL) can approve/reject,
// after confirming the money actually arrived in the bank/JazzCash account.
export async function PATCH(req, { params }) {
  const auth = await requireRole(req, ["admin"]);
  if (auth.error) return auth.error;
  if (!isPlatformAdmin(auth.user)) return fail("Only the platform admin can review payments.", 403);
  const { id } = await params;
  const b = await body(req);
  const result = await mutate((db) =>
    reviewPaymentRequest(db, { requestId: id, status: b.status, reviewerEmail: auth.user.email })
  );
  if (result.error) return fail(result.error, result.status);
  return json({
    request: publicPaymentRequest(result.request, result.clinic.name),
    clinic: result.clinic,
    message: result.request.status === "approved"
      ? `Payment approved. ${result.clinic.name} is now on the ${result.request.plan} plan.`
      : "Payment request rejected. The clinic has been notified.",
  });
}
