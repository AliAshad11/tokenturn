import { loadDb, mutate, id } from "@/lib/db";
import { json, fail, body, requireRole } from "@/lib/api";
import { validateMessage, hasErrors, clean } from "@/lib/validate";
export async function POST(req){
  const b=await body(req); const errors=validateMessage(b);
  if(hasErrors(errors)) return fail("Please fix the highlighted fields.",422,errors);
  const message=await mutate(db=>{
    const m={id:id("message"),name:clean(b.name,60),email:clean(b.email).toLowerCase(),subject:clean(b.subject,100),message:clean(b.message,1000),read:false,createdAt:new Date().toISOString()};
    db.messages.unshift(m); return m;
  });
  return json({message},201);
}
export async function GET(req){
  const auth=await requireRole(req,["admin"]); if(auth.error) return auth.error;
  const db=await loadDb();
  return json({messages:db.messages});
}
