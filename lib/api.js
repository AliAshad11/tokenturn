import { loadDb } from "./db.js";
import { readSession, tokenFromRequest, publicUser } from "./auth.js";

export function json(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers });
}
export function fail(message, status = 400, errors = undefined) {
  return Response.json({ error: message, ...(errors ? { errors } : {}) }, { status });
}
export async function body(req) {
  try { return await req.json(); } catch { return {}; }
}
export async function currentUser(req) {
  const session = readSession(tokenFromRequest(req));
  if (!session) return null;
  const db = await loadDb();
  const user = db.users.find((u) => u.id === session.uid);
  return user ? { db, user, safe: publicUser(user) } : null;
}
export async function requireRole(req, roles) {
  const auth = await currentUser(req);
  if (!auth) return { error: fail("Please log in first.", 401) };
  if (roles && !roles.includes(auth.user.role)) return { error: fail("Your role cannot do this.", 403) };
  return auth;
}
