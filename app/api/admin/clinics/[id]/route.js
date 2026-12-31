import { mutate, notify } from "@/lib/db";
import { json, fail, body, requirePlatformAdmin } from "@/lib/api";
import { PLAN_IDS, planById } from "@/lib/plans";

// Platform admin: PATCH { plan?, disabled? } for any clinic.
export async function PATCH(req, { params }) {
  const auth = await requirePlatformAdmin(req);
  if (auth.error) return auth.error;
  const { id } = await params;
  const b = await body(req);
  if (b.plan !== undefined && !PLAN_IDS.includes(b.plan)) return fail("Unknown plan.", 422);
  if (b.disabled !== undefined && typeof b.disabled !== "boolean") return fail("disabled must be true or false.", 422);
  const result = await mutate((db) => {
    const clinic = db.clinics.find((c) => c.id === id);
    if (!clinic) return { error: "Clinic not found.", status: 404 };
    if (b.disabled === true && clinic.demo) return { error: "The demo clinic cannot be disabled.", status: 422 };
    if (b.plan !== undefined) {
      clinic.plan = b.plan;
      clinic.subscriptionStatus = b.plan === "free" ? null : (clinic.subscriptionStatus || "active");
      clinic.planUpdatedAt = new Date().toISOString();
      notify(db, clinic.id, "billing", "Plan updated", `${clinic.name} is now on the ${planById(b.plan).name} plan (assigned by the platform admin).`);
    }
    if (b.disabled !== undefined) clinic.disabled = b.disabled;
    return { clinic };
  });
  if (result.error) return fail(result.error, result.status);
  return json({ clinic: result.clinic });
}
