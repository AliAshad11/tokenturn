import { loadDb } from "@/lib/db";
import { json, fail } from "@/lib/api";
import { queueOrder, predictWait } from "@/lib/smart";
export async function GET(req){
  const clinicId=new URL(req.url).searchParams.get("clinic")||"demo-clinic";
  const db=await loadDb();
  const clinic=db.clinics.find(c=>c.id===clinicId);
  if(!clinic) return fail("Clinic not found.",404);
  const patients=db.patients.filter(p=>p.clinicId===clinicId);
  const ordered=queueOrder(patients);
  const pub=p=>p?{token:p.token,initial:(p.name||"?").trim().charAt(0).toUpperCase(),priority:p.priority,waitMinutes:predictWait(p,patients,clinic.avgMinutes||10)}:null;
  return json({
    clinic:{id:clinic.id,name:clinic.name},
    nowServing:pub(ordered.find(p=>p.status==="in-consultation")),
    nextUp:ordered.filter(p=>p.status==="waiting").slice(0,5).map(pub),
    waitingCount:patients.filter(p=>p.status==="waiting").length,
    updatedAt:new Date().toISOString(),
  });
}
