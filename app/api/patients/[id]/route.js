import { mutate, notify } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { validatePatient, hasErrors, clean, STATUSES } from "@/lib/validate";
import { VISIT_TYPES } from "@/lib/smart";

export async function PATCH(req,{params}){
  const auth=await requireRole(req); if(auth.error) return auth.error;
  const {id}=await params; const b=await body(req);
  try{
    const patient=await mutate(db=>{
      const p=db.patients.find(x=>x.id===id&&x.clinicId===auth.user.clinicId);
      if(!p) throw Object.assign(new Error("Patient not found."),{status:404});
      const isDoctorAction=b.status==="done"||b.notes!==undefined;
      if(auth.user.role==="doctor"&&!isDoctorAction&&b.status!=="in-consultation") throw Object.assign(new Error("Doctors can complete visits and add notes."),{status:403});
      if(b.name!==undefined||b.reason!==undefined){
        const errors=validatePatient({...p,...b});
        if(hasErrors(errors)) throw Object.assign(new Error("Please fix the highlighted fields."),{status:422,errors});
        p.name=clean(b.name??p.name,60); p.phone=clean(b.phone??p.phone,20); p.reason=clean(b.reason??p.reason,200);
        if(VISIT_TYPES.some(v=>v.id===b.visitType)) p.visitType=b.visitType;
        if(["normal","urgent"].includes(b.priority)) p.priority=b.priority;
      }
      if(b.status!==undefined){
        if(!STATUSES.includes(b.status)) throw Object.assign(new Error("Unknown status."),{status:422});
        p.status=b.status;
        if(b.status==="in-consultation"){p.calledAt=new Date().toISOString();p.doctorId=auth.user.id;}
        if(b.status==="done"){p.completedAt=new Date().toISOString();if(!p.calledAt)p.calledAt=p.completedAt;p.doctorId=auth.user.role==="doctor"?auth.user.id:p.doctorId;}
        if(b.status==="waiting"){p.calledAt=null;p.completedAt=null;}
      }
      if(b.notes!==undefined) p.notes=clean(b.notes,500);
      if(b.status==="done") notify(db,p.clinicId,"visit","Visit completed",`${p.token} (${p.name}) has been seen.`);
      return p;
    });
    return json({patient});
  }catch(e){ return fail(e.message,e.status||500,e.errors); }
}
export async function DELETE(req,{params}){
  const auth=await requireRole(req,["admin","receptionist"]); if(auth.error) return auth.error;
  const {id}=await params;
  const removed=await mutate(db=>{
    const i=db.patients.findIndex(x=>x.id===id&&x.clinicId===auth.user.clinicId);
    if(i<0) return false; db.patients.splice(i,1); return true;
  });
  if(!removed) return fail("Patient not found.",404);
  return json({ok:true});
}
