import { loadDb, mutate } from "@/lib/db";
import { json, body, requireRole } from "@/lib/api";
export async function GET(req){
  const auth=await requireRole(req); if(auth.error) return auth.error;
  const db=await loadDb();
  const list=(db.notifications||[]).filter(n=>n.clinicId===auth.user.clinicId)
    .map(n=>({...n,read:(n.readBy||[]).includes(auth.user.id)}));
  return json({notifications:list,unread:list.filter(n=>!n.read).length});
}
export async function PATCH(req){
  const auth=await requireRole(req); if(auth.error) return auth.error;
  const b=await body(req);
  await mutate(db=>{
    for(const n of db.notifications||[]){
      if(n.clinicId!==auth.user.clinicId) continue;
      if(b.id && n.id!==b.id) continue;
      n.readBy=[...new Set([...(n.readBy||[]),auth.user.id])];
    }
  });
  return json({ok:true});
}
