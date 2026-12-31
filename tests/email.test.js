import test from "node:test";
import assert from "node:assert/strict";
import { renderTemplate, sendEmail, sendTemplate, ownerEmail, PURPOSE } from "../lib/email.js";

test("every template is branded and contains its key content", () => {
  const cases = {
    welcome: [{ name: "Ayesha", clinicName: "Noor Clinic" }, ["Welcome to TokenTurn", "Noor Clinic"]],
    passwordReset: [{ name: "Ayesha", resetUrl: "https://tokenturn.vercel.app/reset-password?token=abc" }, ["Reset your TokenTurn password", "token=abc", "1 hour"]],
    contactOwner: [{ name: "Ali", email: "ali@example.com", subject: "Pricing", message: "Hello there clinic" }, ["ali@example.com", "Pricing", "Hello there clinic"]],
    contactAck: [{ name: "Ali", subject: "Pricing" }, ["We received your message", "Pricing"]],
    paymentReceipt: [{ name: "Ayesha", clinicName: "Noor Clinic", planName: "Pro", amountDisplay: "$9.00" }, ["subscription is active", "Pro", "$9.00"]],
    paymentOwnerNotify: [{ clinicName: "Noor Clinic", planName: "Pro", amountDisplay: "$9.00", customerEmail: "a@c.example" }, ["Payment received", "Noor Clinic", "a@c.example"]],
    paymentFailed: [{ name: "Ayesha", clinicName: "Noor Clinic", planName: "Pro" }, ["payment failed", "update your payment method"]],
    subscriptionCanceled: [{ name: "Ayesha", clinicName: "Noor Clinic" }, ["subscription was canceled", "Free plan"]],
  };
  for (const [kind, [data, needles]] of Object.entries(cases)) {
    const { subject, html, text } = renderTemplate(kind, data);
    assert.ok(subject.length > 3, kind);
    assert.match(html, /Token/);
    assert.match(html, /#0f766e/); // teal
    assert.match(html, /#f59e0b/); // amber
    assert.ok(html.includes("simple token queue"), `${kind} purpose line in html`);
    assert.ok(text.includes(PURPOSE), `${kind} purpose line in text`);
    for (const needle of needles) assert.ok(html.includes(needle) || text.includes(needle) || subject.includes(needle), `${kind}: ${needle}`);
  }
});

test("templates escape user input in html", () => {
  const { html } = renderTemplate("contactOwner", { name: "<script>", email: "a@b.example", subject: "x", message: "<b>hi</b>" });
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
});

test("sendEmail without RESEND_API_KEY logs skipped and never throws", async () => {
  const db = { emailLog: [] };
  const r = await sendTemplate(db, "welcome", "a@b.example", { name: "Ayesha" }, {});
  assert.equal(r.status, "skipped");
  assert.equal(db.emailLog.length, 1);
  assert.equal(db.emailLog[0].status, "skipped");
  assert.equal(db.emailLog[0].kind, "welcome");
  assert.equal(db.emailLog[0].to, "a@b.example");
});

test("sendEmail posts to Resend and logs sent; failures log failed", async () => {
  const db = { emailLog: [] };
  let seen = null;
  const okFetch = async (url, init) => { seen = { url, init }; return { ok: true, json: async () => ({ id: "email_123" }) }; };
  const r = await sendEmail(db, { to: "a@b.example", subject: "Hi", html: "<p>Hi</p>", text: "Hi", kind: "welcome" },
    { RESEND_API_KEY: "re_test" }, okFetch);
  assert.equal(r.status, "sent");
  assert.equal(seen.url, "https://api.resend.com/emails");
  assert.equal(seen.init.headers.Authorization, "Bearer re_test");
  const payload = JSON.parse(seen.init.body);
  assert.deepEqual(payload.to, ["a@b.example"]);
  assert.match(payload.from, /TokenTurn/);
  assert.equal(db.emailLog[0].providerId, "email_123");

  const badFetch = async () => { throw new Error("network down"); };
  const r2 = await sendEmail(db, { to: "a@b.example", subject: "Hi", html: "", text: "", kind: "welcome" },
    { RESEND_API_KEY: "re_test" }, badFetch);
  assert.equal(r2.status, "failed");
  assert.equal(db.emailLog[0].status, "failed");
});

test("ownerEmail defaults and overrides", () => {
  assert.equal(ownerEmail({}), "ashhad374@gmail.com");
  assert.equal(ownerEmail({ OWNER_EMAIL: "owner@example.com" }), "owner@example.com");
});
