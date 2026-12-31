import { loadDb } from "@/lib/db";
import { json, requireRole } from "@/lib/api";
import { analytics } from "@/lib/smart";
export async function GET(req){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const db=await loadDb();
  const patients=db.patients.filter(p=>p.clinicId===auth.user.clinicId);
  const users=db.users.filter(u=>u.clinicId===auth.user.clinicId);
  return json({analytics:analytics(patients,users)});
}
