import { mutate, notify } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
// Manual plan assignment by a clinic admin. There is NO online checkout yet:
// subscriptions are arranged via the contact form and paid directly to the
// owner's bank account. Real gateway integration point: docs/PAYMENTS.md.
const PLANS=["free","pro","clinic-plus"];
export async function POST(req){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const b=await body(req);
  if(!PLANS.includes(b.plan)) return fail("Unknown plan.",422);
  const clinic=await mutate(db=>{
    const c=db.clinics.find(x=>x.id===auth.user.clinicId);
    c.plan=b.plan; c.planUpdatedAt=new Date().toISOString();
    notify(db,c.id,"billing","Plan updated",`${c.name} is now on the ${b.plan} plan (assigned by admin; online payment setup pending).`);
    return c;
  });
  return json({clinic,message:"Plan assigned by admin. Online payment setup is pending — no charge was made through this app."});
}
