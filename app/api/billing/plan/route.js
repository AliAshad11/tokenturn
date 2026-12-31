import { mutate, notify } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { isPlatformAdmin } from "@/lib/payments";
import { PLAN_IDS } from "@/lib/plans";
// Manual plan assignment — platform admin only (PLATFORM_ADMIN_EMAIL), e.g.
// after confirming a direct bank/JazzCash transfer. Clinic admins subscribe
// through POST /api/billing/payment-request instead; they cannot self-upgrade.
export async function POST(req){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  if(!isPlatformAdmin(auth.user)) return fail("Only the platform admin can assign plans manually. Please submit a payment request instead.",403);
  const b=await body(req);
  if(!PLAN_IDS.includes(b.plan)) return fail("Unknown plan.",422);
  const clinic=await mutate(db=>{
    const c=db.clinics.find(x=>x.id===auth.user.clinicId);
    c.plan=b.plan; c.planUpdatedAt=new Date().toISOString();
    notify(db,c.id,"billing","Plan updated",`${c.name} is now on the ${b.plan} plan (assigned by the platform admin after payment verification).`);
    return c;
  });
  return json({clinic,message:"Plan assigned by platform admin. No charge was made through this app."});
}
