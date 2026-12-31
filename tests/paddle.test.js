import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  paddleConfigured, priceIdForPlan, planForPriceId, buildCheckoutRequest,
  createCheckout, verifyPaddleSignature, handlePaddleEvent, PaddleError,
} from "../lib/paddle.js";
import { PLANS, planById, formatUSD } from "../lib/plans.js";
import { isPlatformAdmin } from "../lib/admin.js";

const env = {
  PADDLE_API_KEY: "test-key", PADDLE_ENV: "sandbox",
  PADDLE_PRICE_PRO: "pri_pro", PADDLE_PRICE_CLINIC_PLUS: "pri_plus",
  NEXT_PUBLIC_SITE_URL: "https://tokenturn.vercel.app",
};
const mkDb = () => ({
  clinics: [{ id: "c1", name: "Noor Clinic", plan: "free", subscriptionStatus: null, paddleCustomerId: null, paddleSubscriptionId: null, disabled: false }],
  users: [], patients: [], notifications: [], messages: [],
  paymentEvents: [], processedEvents: [], emailLog: [], passwordResets: [],
});

test("plans are USD: Free $0, Pro $9, Clinic Plus $19", () => {
  assert.deepEqual(PLANS.map((p) => [p.id, p.priceUSD]), [["free", 0], ["pro", 9], ["clinic-plus", 19]]);
  assert.equal(formatUSD(9), "$9");
  assert.equal(planById("pro").name, "Pro");
  assert.ok(planById("clinic-plus").comingSoon.length > 0);
  assert.ok(!JSON.stringify(PLANS).includes("PKR"));
});

test("platform admin matches PLATFORM_ADMIN_EMAIL case-insensitively", () => {
  assert.equal(isPlatformAdmin({ email: "Owner@Example.com" }, { PLATFORM_ADMIN_EMAIL: "owner@example.com" }), true);
  assert.equal(isPlatformAdmin({ email: "other@example.com" }, { PLATFORM_ADMIN_EMAIL: "owner@example.com" }), false);
  assert.equal(isPlatformAdmin({ email: "owner@example.com" }, {}), false);
});

test("checkout builder: sandbox URL, price mapping, custom_data, success_url", () => {
  assert.equal(paddleConfigured(env), true);
  assert.equal(paddleConfigured({}), false);
  assert.equal(priceIdForPlan("pro", env), "pri_pro");
  assert.equal(priceIdForPlan("clinic-plus", env), "pri_plus");
  assert.equal(priceIdForPlan("free", env), null);
  assert.equal(planForPriceId("pri_plus", env), "clinic-plus");

  const { url, init } = buildCheckoutRequest(
    { clinic: { id: "c1" }, plan: "pro", user: { email: "admin@c1.example" } }, env);
  assert.equal(url, "https://sandbox-api.paddle.com/transactions");
  assert.equal(init.headers.Authorization, "Bearer test-key");
  const body = JSON.parse(init.body);
  assert.deepEqual(body.items, [{ price_id: "pri_pro", quantity: 1 }]);
  assert.deepEqual(body.custom_data, { clinicId: "c1", plan: "pro" });
  assert.equal(body.customer.email, "admin@c1.example");
  assert.equal(body.checkout.settings.success_url, "https://tokenturn.vercel.app/pricing?checkout=success");

  const prod = buildCheckoutRequest({ clinic: { id: "c1" }, plan: "clinic-plus", user: {} }, { ...env, PADDLE_ENV: "production" });
  assert.equal(prod.url, "https://api.paddle.com/transactions");
  assert.equal(JSON.parse(prod.init.body).items[0].price_id, "pri_plus");
});

test("checkout builder: unconfigured and invalid plan throw typed errors", () => {
  assert.throws(
    () => buildCheckoutRequest({ clinic: { id: "c1" }, plan: "pro", user: {} }, {}),
    (e) => e instanceof PaddleError && e.code === "not_configured" && e.status === 503);
  assert.throws(
    () => buildCheckoutRequest({ clinic: { id: "c1" }, plan: "free", user: {} }, env),
    (e) => e instanceof PaddleError && e.code === "invalid_plan");
});

test("createCheckout returns checkout url from Paddle response", async () => {
  const fetchFn = async () => ({ ok: true, json: async () => ({ data: { id: "txn_1", checkout: { url: "https://pay.example/checkout" } } }) });
  const r = await createCheckout({ clinic: { id: "c1" }, plan: "pro", user: { email: "a@b.example" } }, env, fetchFn);
  assert.equal(r.url, "https://pay.example/checkout");
  assert.equal(r.transactionId, "txn_1");
});

function signed(body, secret, ts = Math.floor(Date.now() / 1000)) {
  const h1 = crypto.createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex");
  return `ts=${ts};h1=${h1}`;
}

test("webhook signature: valid passes, invalid and stale fail", () => {
  const body = JSON.stringify({ event_id: "evt_1" });
  assert.equal(verifyPaddleSignature(body, signed(body, "s3cret"), "s3cret"), true);
  assert.equal(verifyPaddleSignature(body, signed(body, "wrong"), "s3cret"), false);
  assert.equal(verifyPaddleSignature(body + " ", signed(body, "s3cret"), "s3cret"), false);
  const stale = Math.floor(Date.now() / 1000) - 10 * 60;
  assert.equal(verifyPaddleSignature(body, signed(body, "s3cret", stale), "s3cret"), false);
  assert.equal(verifyPaddleSignature(body, "", "s3cret"), false);
  assert.equal(verifyPaddleSignature(body, signed(body, "s3cret"), ""), false);
});

test("subscription.activated sets plan, status and Paddle ids", () => {
  const db = mkDb();
  const r = handlePaddleEvent(db, {
    event_id: "evt_sub1", event_type: "subscription.activated",
    data: { id: "sub_1", status: "active", customer_id: "ctm_1", custom_data: { clinicId: "c1", plan: "clinic-plus" }, items: [{ price: { id: "pri_plus" } }] },
  }, env);
  assert.equal(r.clinic.plan, "clinic-plus");
  assert.equal(r.clinic.subscriptionStatus, "active");
  assert.equal(r.clinic.paddleSubscriptionId, "sub_1");
  assert.equal(r.clinic.paddleCustomerId, "ctm_1");
});

test("transaction.completed activates plan, records payment, is idempotent", () => {
  const db = mkDb();
  const event = {
    event_id: "evt_txn1", event_type: "transaction.completed",
    data: {
      id: "txn_1", subscription_id: "sub_1", customer_id: "ctm_1", currency_code: "USD",
      custom_data: { clinicId: "c1", plan: "pro" },
      details: { totals: { total: "900", currency_code: "USD" } },
    },
  };
  const r = handlePaddleEvent(db, event, env);
  assert.equal(r.clinic.plan, "pro");
  assert.equal(r.clinic.subscriptionStatus, "active");
  assert.deepEqual(r.actions, ["paymentReceipt", "paymentOwnerNotify"]);
  assert.equal(db.paymentEvents.length, 1);
  assert.equal(db.paymentEvents[0].amount, 9);
  assert.equal(db.paymentEvents[0].status, "completed");
  assert.equal(db.paymentEvents[0].clinicId, "c1");

  const again = handlePaddleEvent(db, event, env);
  assert.equal(again.duplicate, true);
  assert.equal(db.paymentEvents.length, 1);
});

test("transaction.payment_failed marks past_due and records failure", () => {
  const db = mkDb();
  db.clinics[0].plan = "pro"; db.clinics[0].subscriptionStatus = "active";
  const r = handlePaddleEvent(db, {
    event_id: "evt_fail1", event_type: "transaction.payment_failed",
    data: { id: "txn_2", subscription_id: "sub_1", customer_id: "ctm_1", custom_data: { clinicId: "c1", plan: "pro" }, details: { totals: { total: "900" } } },
  }, env);
  assert.equal(r.clinic.subscriptionStatus, "past_due");
  assert.equal(r.clinic.plan, "pro");
  assert.deepEqual(r.actions, ["paymentFailed"]);
  assert.equal(db.paymentEvents[0].status, "failed");
});

test("subscription.canceled downgrades to free", () => {
  const db = mkDb();
  db.clinics[0].plan = "pro"; db.clinics[0].subscriptionStatus = "active"; db.clinics[0].paddleSubscriptionId = "sub_1";
  const r = handlePaddleEvent(db, {
    event_id: "evt_cancel1", event_type: "subscription.canceled",
    data: { id: "sub_1", status: "canceled", customer_id: "ctm_1", custom_data: { clinicId: "c1", plan: "pro" } },
  }, env);
  assert.equal(r.clinic.plan, "free");
  assert.equal(r.clinic.subscriptionStatus, "canceled");
  assert.deepEqual(r.actions, ["subscriptionCanceled"]);
});

test("scheduled cancel on subscription.updated keeps plan until canceled", () => {
  const db = mkDb();
  db.clinics[0].plan = "pro";
  const r = handlePaddleEvent(db, {
    event_id: "evt_sched1", event_type: "subscription.updated",
    data: { id: "sub_1", status: "active", customer_id: "ctm_1", custom_data: { clinicId: "c1", plan: "pro" }, scheduled_change: { action: "cancel" } },
  }, env);
  assert.equal(r.clinic.plan, "pro");
  assert.equal(r.clinic.cancelAtPeriodEnd, true);
});

test("full refund adjustment downgrades to free; partial does not", () => {
  const db = mkDb();
  db.clinics[0].plan = "pro"; db.clinics[0].subscriptionStatus = "active";
  const partial = handlePaddleEvent(db, {
    event_id: "evt_adj1", event_type: "adjustment.created",
    data: { id: "adj_1", action: "refund", type: "partial", transaction_id: "txn_1", customer_id: "ctm_1", custom_data: { clinicId: "c1" }, totals: { total: "100" } },
  }, env);
  assert.equal(partial.clinic.plan, "pro");
  const full = handlePaddleEvent(db, {
    event_id: "evt_adj2", event_type: "adjustment.created",
    data: { id: "adj_2", action: "refund", type: "full", transaction_id: "txn_1", customer_id: "ctm_1", custom_data: { clinicId: "c1" }, totals: { total: "900" } },
  }, env);
  assert.equal(full.clinic.plan, "free");
  assert.equal(full.clinic.subscriptionStatus, "canceled");
  assert.equal(db.paymentEvents.filter((e) => e.status === "refunded").length, 2);
});

test("unknown events are ignored but marked processed", () => {
  const db = mkDb();
  const r = handlePaddleEvent(db, { event_id: "evt_x", event_type: "customer.created", data: { id: "ctm_9" } }, env);
  assert.equal(r.ignored, true);
  assert.equal(db.processedEvents.length, 1);
});
