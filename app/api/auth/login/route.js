import { loadDb } from "@/lib/db";
import { verifyPassword, createSession, sessionCookie, publicUser } from "@/lib/auth";
import { json, fail, body } from "@/lib/api";
import { clean } from "@/lib/validate";
import { loginRateLimited, recordLoginFailure, clearLoginFailures } from "@/lib/rateLimit";
export async function POST(req){
  const b=await body(req); const key=clean(b.email).toLowerCase();
  if(loginRateLimited(key)) return fail("Too many login attempts. Please wait 15 minutes.",429);
  const db=await loadDb();
  const user=db.users.find(u=>u.email===clean(b.email).toLowerCase());
  if(!user||!verifyPassword(b.password||"",user.passwordHash)){ recordLoginFailure(key); return fail("Email or password is incorrect.",401); }
  const clinic=db.clinics.find(c=>c.id===user.clinicId);
  if(clinic?.disabled) return fail("This clinic account is disabled. Contact support.",403);
  clearLoginFailures(key);
  return json({user:publicUser(user)},200,{"Set-Cookie":sessionCookie(createSession(user.id))});
}
