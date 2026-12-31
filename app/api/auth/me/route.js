import { currentUser, json } from "@/lib/api";
export async function GET(req){
  const auth=await currentUser(req);
  if(!auth) return json({user:null,clinic:null});
  const clinic=auth.db.clinics.find(c=>c.id===auth.user.clinicId)||null;
  return json({user:auth.safe,clinic});
}
