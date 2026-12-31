import { mutate, notify } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { isPlatformAdmin } from "@/lib/admin";
import { PLAN_IDS, planById } from "@/lib/plans";

// Manual plan assignment — platform admin only (PLATFORM_ADMIN_EMAIL).
// Clinic admins subscribe through Paddle checkout (POST /api/billing/checkout);
// they cannot self-upgrade here. Optional body.clinicId targets another clinic.
export async function POST(req) {
  const auth = await requireRole(req, ["admin"]);
  if (auth.error) return auth.error;
  if (!isPlatformAdmin(auth.user)) return fail("Only the platform admin can assign plans manually. Please subscribe through checkout instead.", 403);
  const b = await body(req);
  if (!PLAN_IDS.includes(b.plan)) return fail("Unknown plan.", 422);
  const clinicId = b.clinicId || auth.user.clinicId;
  const clinic = await mutate((db) => {
    const c = db.clinics.find((x) => x.id === clinicId);
    if (!c) return null;
    c.plan = b.plan;
    c.subscriptionStatus = b.plan === "free" ? null : "active";
    c.planUpdatedAt = new Date().toISOString();
    notify(db, c.id, "billing", "Plan updated", `${c.name} is now on the ${planById(b.plan).name} plan (assigned by the platform admin).`);
    return c;
  });
  if (!clinic) return fail("Clinic not found.", 404);
  return json({ clinic, message: "Plan assigned by platform admin. No charge was made through this app." });
}
