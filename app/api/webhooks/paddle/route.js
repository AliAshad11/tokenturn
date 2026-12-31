import { loadDb, mutate } from "@/lib/db";
import { json, fail, sendTemplateEmails } from "@/lib/api";
import { verifyPaddleSignature, handlePaddleEvent } from "@/lib/paddle";
import { ownerEmail } from "@/lib/email";
import { planById } from "@/lib/plans";

// Paddle webhook: verify signature over the raw body, apply the event
// (idempotent by event_id), then email customer/owner. Always 200 for
// handled or ignored events so Paddle does not retry them.
export async function POST(req) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) return fail("Webhook is not configured.", 503);
  const rawBody = await req.text();
  if (!verifyPaddleSignature(rawBody, req.headers.get("paddle-signature"), secret)) {
    return fail("Invalid signature.", 401);
  }
  let event;
  try { event = JSON.parse(rawBody); } catch { return fail("Invalid JSON.", 400); }

  const result = await mutate((db) => handlePaddleEvent(db, event));
  const clinic = result.clinic;
  if (clinic && result.actions.length) {
    const db = await loadDb();
    const admin = db.users.find((u) => u.clinicId === clinic.id && u.role === "admin");
    const amount = result.paymentEvent?.amount;
    const data = {
      name: admin?.name, clinicName: clinic.name, plan: clinic.plan,
      planName: planById(clinic.plan)?.name || clinic.plan,
      amount, currency: result.paymentEvent?.currency || "USD",
      amountDisplay: amount != null ? `$${Number(amount).toFixed(2)}` : undefined,
      customerEmail: admin?.email,
    };
    await sendTemplateEmails(result.actions.map((kind) => ({
      kind,
      to: kind === "paymentOwnerNotify" ? ownerEmail() : admin?.email,
      data,
    })));
  }
  return json({ ok: true, ignored: Boolean(result.ignored), duplicate: Boolean(result.duplicate) });
}
