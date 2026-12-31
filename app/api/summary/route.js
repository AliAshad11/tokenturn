import { loadDb } from "@/lib/db";
import { json, requireRole } from "@/lib/api";
import { daySummary } from "@/lib/smart";
export async function GET(req){
  const auth=await requireRole(req); if(auth.error) return auth.error;
  const db=await loadDb();
  const clinic=db.clinics.find(c=>c.id===auth.user.clinicId);
  const today=new Date().toISOString().slice(0,10);
  const patients=db.patients.filter(p=>p.clinicId===auth.user.clinicId&&p.createdAt.slice(0,10)===today);
  return json({summary:daySummary(patients,clinic?.name)});
}
