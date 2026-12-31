import { loadDb, mutate, id } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { clean, isEmail, ROLES } from "@/lib/validate";
import { hashPassword, publicUser } from "@/lib/auth";
export async function GET(req){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const db=await loadDb();
  return json({users:db.users.filter(u=>u.clinicId===auth.user.clinicId).map(publicUser)});
}
export async function POST(req){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const b=await body(req);
  if(clean(b.name).length<2||!isEmail(b.email)||String(b.password||"").length<8||!ROLES.includes(b.role))
    return fail("Name, valid email, role and an 8+ character password are required.",422);
  try{
    const user=await mutate(db=>{
      if(db.users.some(u=>u.email===clean(b.email).toLowerCase())) throw Object.assign(new Error("That email is already registered."),{status:409});
      const u={id:id("user"),clinicId:auth.user.clinicId,name:clean(b.name,60),email:clean(b.email).toLowerCase(),role:b.role,passwordHash:hashPassword(b.password),createdAt:new Date().toISOString()};
      db.users.push(u); return publicUser(u);
    });
    return json({user},201);
  }catch(e){ return fail(e.message,e.status||500); }
}
