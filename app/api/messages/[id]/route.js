import { mutate } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
export async function PATCH(req,{params}){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const {id}=await params; const b=await body(req);
  const message=await mutate(db=>{
    const m=db.messages.find(x=>x.id===id); if(m) m.read=Boolean(b.read); return m||null;
  });
  if(!message) return fail("Message not found.",404);
  return json({message});
}
export async function DELETE(req,{params}){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const {id}=await params;
  const removed=await mutate(db=>{
    const i=db.messages.findIndex(x=>x.id===id);
    if(i<0) return false; db.messages.splice(i,1); return true;
  });
  if(!removed) return fail("Message not found.",404);
  return json({ok:true});
}
