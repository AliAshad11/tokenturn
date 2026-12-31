import { clearCookie } from "@/lib/auth";
import { json } from "@/lib/api";
export async function POST(){ return json({ok:true},200,{"Set-Cookie":clearCookie()}); }
