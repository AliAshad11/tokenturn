import { loadDb, mutate, id, nextToken, notify } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { validatePatient, hasErrors, clean } from "@/lib/validate";
import { queueOrder, predictWait, suggestPriority, VISIT_TYPES } from "@/lib/smart";

function decorate(db, clinicId){
  const clinic=db.clinics.find(c=>c.id===clinicId);
  const patients=db.patients.filter(p=>p.clinicId===clinicId);
  return queueOrder(patients).map(p=>({...p,waitMinutes:predictWait(p,patients,clinic?.avgMinutes||10)}));
}
export async function GET(req){
  const auth=await requireRole(req); if(auth.error) return auth.error;
  const db=await loadDb();
  const clinic=db.clinics.find(c=>c.id===auth.user.clinicId);
  return json({patients:decorate(db,auth.user.clinicId),clinic});
}
export async function POST(req){
  const auth=await requireRole(req,["admin","receptionist"]); if(auth.error) return auth.error;
  const b=await body(req); const errors=validatePatient(b);
  if(hasErrors(errors)) return fail("Please fix the highlighted fields.",422,errors);
  const visitType=VISIT_TYPES.some(v=>v.id===b.visitType)?b.visitType:"general";
  const patient=await mutate(db=>{
    const clinic=db.clinics.find(c=>c.id===auth.user.clinicId);
    const {number,token}=nextToken(db,clinic);
    const p={id:id("patient"),clinicId:clinic.id,number,token,name:clean(b.name,60),phone:clean(b.phone,20),reason:clean(b.reason,200),visitType,priority:b.priority||suggestPriority(b.reason).priority,status:"waiting",notes:"",createdAt:new Date().toISOString(),calledAt:null,completedAt:null,doctorId:null};
    db.patients.push(p);
    if(p.priority==="urgent") notify(db,clinic.id,"urgent","Urgent patient added",`${p.token} (${p.name}) was added as urgent: ${p.reason}`);
    const waiting=db.patients.filter(x=>x.clinicId===clinic.id&&x.status==="waiting").length;
    if(waiting>=5) notify(db,clinic.id,"queue","Queue is getting long",`${waiting} patients are now waiting at ${clinic.name}.`);
    return p;
  });
  return json({patient},201);
}
