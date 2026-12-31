import { mutate, id } from "@/lib/db";
import { hashPassword, createSession, sessionCookie, publicUser } from "@/lib/auth";
import { json, fail, body, sendTemplateEmails } from "@/lib/api";
import { validateSignup, hasErrors, clean } from "@/lib/validate";
export async function POST(req){
  const b=await body(req); const errors=validateSignup(b);
  if(hasErrors(errors)) return fail("Please fix the highlighted fields.",422,errors);
  try{
    const created=await mutate(db=>{
      if(db.users.some(u=>u.email===clean(b.email).toLowerCase())) throw Object.assign(new Error("An account with this email already exists."),{status:409});
      const clinic={id:id("clinic"),name:clean(b.clinicName,80),tokenPrefix:"A",avgMinutes:10,plan:"free",subscriptionStatus:null,paddleCustomerId:null,paddleSubscriptionId:null,disabled:false,createdAt:new Date().toISOString()};
      db.clinics.push(clinic);
      const user={id:id("user"),clinicId:clinic.id,name:clean(b.name,60),email:clean(b.email).toLowerCase(),role:"admin",passwordHash:hashPassword(b.password),createdAt:new Date().toISOString()};
      db.users.push(user); return {user,clinic};
    });
    await sendTemplateEmails([{kind:"welcome",to:created.user.email,data:{name:created.user.name,clinicName:created.clinic.name}}]);
    return json({user:publicUser(created.user),clinic:created.clinic},201,{"Set-Cookie":sessionCookie(createSession(created.user.id))});
  }catch(e){ return fail(e.message,e.status||500); }
}
