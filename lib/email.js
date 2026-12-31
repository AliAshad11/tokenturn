import crypto from "node:crypto";

// Transactional email via Resend (https://api.resend.com/emails).
// Env: RESEND_API_KEY, EMAIL_FROM, OWNER_EMAIL.
//
// Usage / db-mutation design: sendEmail(db, ...) appends an entry to
// db.emailLog, so it needs a db object that will be persisted. Callers
// should NOT send from inside a mutate() callback that might be retried
// (a Blob version conflict re-runs the callback and could double-send).
// Instead: do the main mutation first, collect what to send, then use
// sendTemplateEmails() from lib/api.js, which sends outside mutate() and
// merges the emailLog entries afterwards (de-duplicated by id).
// sendEmail never throws; failures are logged with status "failed", and
// with no RESEND_API_KEY the status is "skipped" (still logged).

export const PURPOSE =
  "TokenTurn gives small clinics a simple token queue: reception adds walk-in patients, each gets a token number, the doctor calls them in order, and the waiting-room screen shows whose turn it is — so nobody has to shout names or guess how long the wait is.";

export function ownerEmail(env = process.env) {
  return env.OWNER_EMAIL || "ashhad374@gmail.com";
}
export function emailConfigured(env = process.env) {
  return Boolean(env.RESEND_API_KEY);
}
export function siteUrl(env = process.env) {
  return String(env.NEXT_PUBLIC_SITE_URL || "https://tokenturn.vercel.app").replace(/\/+$/, "");
}

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function layout(title, bodyHtml, bodyText) {
  const html = `<!doctype html><html><body style="margin:0;background:#f0fdfa;font-family:Arial,Helvetica,sans-serif;color:#134e4a">
<div style="max-width:560px;margin:24px auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #ccfbf1">
<div style="background:#0f766e;padding:20px 28px"><span style="color:#ffffff;font-size:24px;font-weight:800">Token<span style="color:#f59e0b">Turn</span></span></div>
<div style="padding:28px"><h1 style="font-size:20px;margin:0 0 14px">${esc(title)}</h1>${bodyHtml}</div>
<div style="padding:18px 28px;background:#f0fdfa;border-top:3px solid #f59e0b;font-size:12px;color:#115e59">
<p style="margin:0 0 8px">${esc(PURPOSE)}</p>
<p style="margin:0">TokenTurn · <a href="${siteUrl()}" style="color:#0f766e">${siteUrl()}</a></p>
</div></div></body></html>`;
  const text = `${title}\n\n${bodyText}\n\n—\n${PURPOSE}\nTokenTurn · ${siteUrl()}`;
  return { html, text };
}
const p = (t) => `<p style="line-height:1.6;margin:0 0 12px">${t}</p>`;
const button = (href, label) =>
  `<p style="margin:18px 0"><a href="${esc(href)}" style="background:#f59e0b;color:#451a03;font-weight:700;padding:12px 22px;border-radius:8px;text-decoration:none">${esc(label)}</a></p>`;

const money = (d) => d.amountDisplay || (d.amount != null ? `${d.currency || "USD"} ${d.amount}` : "");

export function renderTemplate(kind, data = {}) {
  const name = data.name || "there";
  switch (kind) {
    case "welcome": {
      const subject = "Welcome to TokenTurn";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, welcome to TokenTurn${data.clinicName ? ` — <strong>${esc(data.clinicName)}</strong> is set up` : ""}.`) +
        p("Add your first walk-in patient, give them a token number, and open the waiting-room display so everyone can see whose turn it is.") +
        button(`${siteUrl()}/dashboard`, "Open your dashboard"),
        `Hi ${name}, welcome to TokenTurn${data.clinicName ? ` — ${data.clinicName} is set up` : ""}.\nAdd your first walk-in patient, give them a token number, and open the waiting-room display so everyone can see whose turn it is.\nOpen your dashboard: ${siteUrl()}/dashboard`) };
    }
    case "passwordReset": {
      const subject = "Reset your TokenTurn password";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, we received a request to reset your TokenTurn password.`) +
        button(data.resetUrl || "#", "Reset password") +
        p("This link expires in 1 hour and can be used once. If you did not ask for this, ignore this email — your password stays the same."),
        `Hi ${name}, we received a request to reset your TokenTurn password.\nReset it here (expires in 1 hour, single use): ${data.resetUrl || ""}\nIf you did not ask for this, ignore this email — your password stays the same.`) };
    }
    case "contactOwner": {
      const subject = `TokenTurn contact: ${data.subject || "New message"}`;
      const lines = [`From: ${data.name || ""} <${data.email || ""}>`, `Subject: ${data.subject || ""}`, "", data.message || ""];
      return { subject, ...layout("New contact message",
        p(`<strong>From:</strong> ${esc(data.name)} &lt;${esc(data.email)}&gt;`) +
        p(`<strong>Subject:</strong> ${esc(data.subject)}`) + p(esc(data.message)),
        lines.join("\n")) };
    }
    case "contactAck": {
      const subject = "We received your message — TokenTurn";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, thanks for contacting TokenTurn${data.subject ? ` about “${esc(data.subject)}”` : ""}. We have received your message and will reply by email.`) ,
        `Hi ${name}, thanks for contacting TokenTurn${data.subject ? ` about "${data.subject}"` : ""}. We have received your message and will reply by email.`) };
    }
    case "paymentReceipt": {
      const subject = "Your TokenTurn subscription is active";
      const amt = money(data);
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, thanks for subscribing${data.clinicName ? ` — <strong>${esc(data.clinicName)}</strong>` : ""} is now on the <strong>${esc(data.planName || data.plan || "")}</strong> plan${amt ? ` (${esc(amt)})` : ""}.`) +
        p("Paddle, our payment provider, also emails you the formal invoice/receipt. You can manage or cancel your subscription from the pricing page."),
        `Hi ${name}, thanks for subscribing${data.clinicName ? ` — ${data.clinicName}` : ""} is now on the ${data.planName || data.plan || ""} plan${amt ? ` (${amt})` : ""}.\nPaddle, our payment provider, also emails you the formal invoice/receipt. You can manage or cancel your subscription from the pricing page.`) };
    }
    case "paymentOwnerNotify": {
      const subject = `TokenTurn payment received: ${data.clinicName || "clinic"} (${data.planName || data.plan || ""})`;
      const amt = money(data);
      return { subject, ...layout("Payment received",
        p(`<strong>${esc(data.clinicName || "A clinic")}</strong> subscribed to <strong>${esc(data.planName || data.plan || "")}</strong>${amt ? ` — ${esc(amt)}` : ""}.`) +
        (data.customerEmail ? p(`Customer email: ${esc(data.customerEmail)}`) : ""),
        `${data.clinicName || "A clinic"} subscribed to ${data.planName || data.plan || ""}${amt ? ` — ${amt}` : ""}.${data.customerEmail ? `\nCustomer email: ${data.customerEmail}` : ""}`) };
    }
    case "paymentFailed": {
      const subject = "TokenTurn payment failed — please update your payment method";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, the latest payment for ${data.clinicName ? `<strong>${esc(data.clinicName)}</strong>` : "your clinic"}${data.planName ? ` (${esc(data.planName)} plan)` : ""} could not be collected.`) +
        p("Please update your payment method from the pricing page (Manage subscription) so your plan stays active."),
        `Hi ${name}, the latest payment for ${data.clinicName || "your clinic"}${data.planName ? ` (${data.planName} plan)` : ""} could not be collected.\nPlease update your payment method from the pricing page (Manage subscription) so your plan stays active.`) };
    }
    case "subscriptionCanceled": {
      const subject = "Your TokenTurn subscription was canceled";
      return { subject, ...layout(subject,
        p(`Hi ${esc(name)}, the TokenTurn subscription for ${data.clinicName ? `<strong>${esc(data.clinicName)}</strong>` : "your clinic"} has been canceled and the clinic is back on the Free plan.`) +
        p("Your queue, patients and history are still there. You can resubscribe any time from the pricing page."),
        `Hi ${name}, the TokenTurn subscription for ${data.clinicName || "your clinic"} has been canceled and the clinic is back on the Free plan.\nYour queue, patients and history are still there. You can resubscribe any time from the pricing page.`) };
    }
    default:
      throw new Error(`Unknown email template: ${kind}`);
  }
}

export async function sendEmail(db, { to, subject, html, text, kind } = {}, env = process.env, fetchFn = fetch) {
  const entry = {
    id: `email_${crypto.randomBytes(8).toString("hex")}`,
    kind: kind || null, to: to || null, subject: subject || null,
    status: "skipped", createdAt: new Date().toISOString(),
  };
  const log = () => {
    if (db) {
      db.emailLog ||= [];
      db.emailLog.unshift(entry);
      db.emailLog = db.emailLog.slice(0, 500);
    }
  };
  if (!env.RESEND_API_KEY || !to) { log(); return { status: entry.status, id: entry.id }; }
  try {
    const res = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.EMAIL_FROM || "TokenTurn <onboarding@resend.dev>", to: [to], subject, html, text }),
    });
    if (!res.ok) throw new Error(`Resend responded ${res.status}`);
    const data = await res.json().catch(() => ({}));
    entry.status = "sent";
    if (data.id) entry.providerId = data.id;
  } catch (e) {
    entry.status = "failed";
    entry.error = String(e.message || e).slice(0, 200);
  }
  log();
  return { status: entry.status, id: entry.id };
}

// Convenience: render + send one template. Same db/logging rules as sendEmail.
export async function sendTemplate(db, kind, to, data = {}, env = process.env, fetchFn = fetch) {
  const { subject, html, text } = renderTemplate(kind, data);
  return sendEmail(db, { to, subject, html, text, kind }, env, fetchFn);
}
