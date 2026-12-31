import { mutate } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { ROLES } from "@/lib/validate";
import { publicUser } from "@/lib/auth";
export async function PATCH(req,{params}){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const {id}=await params; const b=await body(req);
  if(!ROLES.includes(b.role)) return fail("Unknown role.",422);
  try{
    const user=await mutate(db=>{
      const u=db.users.find(x=>x.id===id&&x.clinicId===auth.user.clinicId);
      if(!u) throw Object.assign(new Error("User not found."),{status:404});
      if(u.id===auth.user.id&&b.role!=="admin") throw Object.assign(new Error("You cannot remove your own admin role."),{status:409});
      u.role=b.role; return publicUser(u);
    });
    return json({user});
  }catch(e){ return fail(e.message,e.status||500); }
}
export async function DELETE(req,{params}){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const {id}=await params;
  try{
    await mutate(db=>{
      if(id===auth.user.id) throw Object.assign(new Error("You cannot delete your own account."),{status:409});
      const i=db.users.findIndex(x=>x.id===id&&x.clinicId===auth.user.clinicId);
      if(i<0) throw Object.assign(new Error("User not found."),{status:404});
      db.users.splice(i,1);
    });
    return json({ok:true});
  }catch(e){ return fail(e.message,e.status||500); }
}
