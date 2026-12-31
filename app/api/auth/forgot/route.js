import { mutate, loadDb } from "@/lib/db";
import { json, fail, body, sendTemplateEmails } from "@/lib/api";
import { clean, isEmail } from "@/lib/validate";
import { issueReset, resetUrl } from "@/lib/reset";
import { rateLimited, recordAttempt } from "@/lib/rateLimit";

const GENERIC = { ok: true, message: "If an account exists for that email, a password reset link has been sent." };

// Always answers generically (no account enumeration). Honeypot: "website".
export async function POST(req) {
  const b = await body(req);
  if (clean(b.website)) return json(GENERIC);
  const email = clean(b.email).toLowerCase();
  const key = `forgot:${email || req.headers.get("x-forwarded-for") || "unknown"}`;
  if (rateLimited(key, 5)) return fail("Too many requests. Please wait 15 minutes and try again.", 429);
  recordAttempt(key);
  if (!isEmail(email)) return json(GENERIC);
  const db = await loadDb();
  const user = db.users.find((u) => u.email === email);
  if (!user) return json(GENERIC);
  const token = await mutate((d) => {
    const fresh = d.users.find((u) => u.id === user.id);
    return fresh ? issueReset(d, fresh.id) : null;
  });
  if (token) {
    await sendTemplateEmails([{ kind: "passwordReset", to: user.email, data: { name: user.name, resetUrl: resetUrl(token) } }]);
  }
  return json(GENERIC);
}
