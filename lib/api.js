import { loadDb, mutate } from "./db.js";
import { isPlatformAdmin } from "./admin.js";
import { sendTemplate } from "./email.js";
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

export async function requirePlatformAdmin(req) {
  const auth = await currentUser(req);
  if (!auth) return { error: fail("Please log in first.", 401) };
  if (!isPlatformAdmin(auth.user)) return { error: fail("Only the platform admin can do this.", 403) };
  return auth;
}

// Send template emails outside mutate() (so a db retry can never double-send),
// then merge the resulting emailLog entries into the db, de-duplicated by id.
// emails: [{ kind, to, data }]
export async function sendTemplateEmails(emails) {
  const logDb = { emailLog: [] };
  const results = [];
  for (const e of emails) {
    if (!e?.kind) continue;
    results.push(await sendTemplate(logDb, e.kind, e.to || null, e.data || {}));
  }
  if (logDb.emailLog.length) {
    await mutate((db) => {
      db.emailLog ||= [];
      const known = new Set(db.emailLog.map((x) => x.id));
      db.emailLog = [...logDb.emailLog.filter((x) => !known.has(x.id)), ...db.emailLog].slice(0, 500);
    });
  }
  return results;
}
