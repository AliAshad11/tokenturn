import { mutate } from "@/lib/db";
import { json, fail, requireRole } from "@/lib/api";
import { queueOrder } from "@/lib/smart";
export async function POST(req){
  const auth=await requireRole(req); if(auth.error) return auth.error;
  try{
    const patient=await mutate(db=>{
      const mine=db.patients.filter(p=>p.clinicId===auth.user.clinicId);
      if(mine.some(p=>p.status==="in-consultation")) throw Object.assign(new Error("A patient is already in consultation. Complete that visit first."),{status:409});
      const next=queueOrder(mine).find(p=>p.status==="waiting");
      if(!next) throw Object.assign(new Error("No patients are waiting."),{status:404});
      next.status="in-consultation"; next.calledAt=new Date().toISOString();
      if(auth.user.role==="doctor") next.doctorId=auth.user.id;
      return next;
    });
    return json({patient});
  }catch(e){ return fail(e.message,e.status||500); }
}
