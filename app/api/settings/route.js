import { mutate, loadDb } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { clean } from "@/lib/validate";
import { hashPassword, verifyPassword, publicUser } from "@/lib/auth";
export async function GET(req){
  const auth=await requireRole(req); if(auth.error) return auth.error;
  const db=await loadDb();
  return json({user:auth.safe,clinic:db.clinics.find(c=>c.id===auth.user.clinicId)});
}
export async function PUT(req){
  const auth=await requireRole(req); if(auth.error) return auth.error;
  const b=await body(req);
  try{
    const result=await mutate(db=>{
      const user=db.users.find(u=>u.id===auth.user.id);
      const clinic=db.clinics.find(c=>c.id===auth.user.clinicId);
      if(b.action==="profile"){
        if(clean(b.name).length<2) throw Object.assign(new Error("Name is required."),{status:422});
        user.name=clean(b.name,60);
      }else if(b.action==="password"){
        if(!verifyPassword(b.currentPassword||"",user.passwordHash)) throw Object.assign(new Error("Current password is incorrect."),{status:401});
        if(String(b.newPassword||"").length<8) throw Object.assign(new Error("New password must be at least 8 characters."),{status:422});
        user.passwordHash=hashPassword(b.newPassword);
      }else if(b.action==="clinic"){
        if(auth.user.role!=="admin") throw Object.assign(new Error("Only admins can change clinic settings."),{status:403});
        if(clean(b.name).length<2) throw Object.assign(new Error("Clinic name is required."),{status:422});
        clinic.name=clean(b.name,80);
        clinic.tokenPrefix=(clean(b.tokenPrefix,3).toUpperCase().replace(/[^A-Z0-9]/g,"")||"A");
        const avg=Number(b.avgMinutes);
        if(!Number.isFinite(avg)||avg<2||avg>60) throw Object.assign(new Error("Average minutes must be between 2 and 60."),{status:422});
        clinic.avgMinutes=Math.round(avg);
      }else throw Object.assign(new Error("Unknown action."),{status:422});
      return {user:publicUser(user),clinic};
    });
    return json(result);
  }catch(e){ return fail(e.message,e.status||500); }
}
