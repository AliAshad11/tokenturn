import { loadDb, mutate, id } from "@/lib/db";
import { json, fail, body, requireRole, sendTemplateEmails } from "@/lib/api";
import { validateMessage, hasErrors, clean } from "@/lib/validate";
import { ownerEmail } from "@/lib/email";
import { rateLimited, recordAttempt } from "@/lib/rateLimit";

// Contact form: stored in the admin inbox, emailed to the owner, and the
// sender gets an acknowledgement. Honeypot field: "website".
export async function POST(req) {
  const b = await body(req);
  if (clean(b.website)) return json({ ok: true, message: null }, 201);
  const errors = validateMessage(b);
  if (hasErrors(errors)) return fail("Please fix the highlighted fields.", 422, errors);
  const key = `contact:${clean(b.email).toLowerCase()}`;
  if (rateLimited(key, 5)) return fail("Too many messages. Please wait 15 minutes and try again.", 429);
  recordAttempt(key);
  const message = await mutate((db) => {
    const m = { id: id("message"), name: clean(b.name, 60), email: clean(b.email).toLowerCase(), subject: clean(b.subject, 100), message: clean(b.message, 1000), read: false, createdAt: new Date().toISOString() };
    db.messages.unshift(m);
    return m;
  });
  await sendTemplateEmails([
    { kind: "contactOwner", to: ownerEmail(), data: message },
    { kind: "contactAck", to: message.email, data: message },
  ]);
  return json({ message }, 201);
}
export async function GET(req) {
  const auth = await requireRole(req, ["admin"]);
  if (auth.error) return auth.error;
  const db = await loadDb();
  return json({ messages: db.messages });
}
