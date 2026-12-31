import crypto from "node:crypto";
import { notify } from "./db.js";
import { PAID_PLAN_IDS, planById } from "./plans.js";
import { siteUrl } from "./email.js";

// Paddle Billing integration.
// Env: PADDLE_API_KEY, PADDLE_WEBHOOK_SECRET, PADDLE_ENV (sandbox|production,
// default sandbox), PADDLE_PRICE_PRO, PADDLE_PRICE_CLINIC_PLUS,
// NEXT_PUBLIC_PADDLE_CLIENT_TOKEN (frontend Paddle.js; not needed server-side).

export class PaddleError extends Error {
  constructor(message, { code = "paddle_error", status = 502 } = {}) {
    super(message);
    this.name = "PaddleError";
    this.code = code;
    this.status = status;
  }
}

export function paddleEnv(env = process.env) {
  return env.PADDLE_ENV === "production" ? "production" : "sandbox";
}
export function paddleApiBase(env = process.env) {
  return paddleEnv(env) === "production" ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";
}
export function priceIdForPlan(plan, env = process.env) {
  if (plan === "pro") return env.PADDLE_PRICE_PRO || null;
  if (plan === "clinic-plus") return env.PADDLE_PRICE_CLINIC_PLUS || null;
  return null;
}
export function planForPriceId(priceId, env = process.env) {
  if (!priceId) return null;
  if (priceId === env.PADDLE_PRICE_PRO) return "pro";
  if (priceId === env.PADDLE_PRICE_CLINIC_PLUS) return "clinic-plus";
  return null;
}
export function paddleConfigured(env = process.env) {
  return Boolean(env.PADDLE_API_KEY && env.PADDLE_PRICE_PRO && env.PADDLE_PRICE_CLINIC_PLUS);
}
export function paddleWebhookConfigured(env = process.env) {
  return Boolean(env.PADDLE_WEBHOOK_SECRET);
}

export function buildCheckoutRequest({ clinic, plan, user } = {}, env = process.env) {
  if (!PAID_PLAN_IDS.includes(plan)) throw new PaddleError("Choose a paid plan to subscribe.", { code: "invalid_plan", status: 422 });
  if (!paddleConfigured(env)) throw new PaddleError("Checkout is being set up — contact us to subscribe.", { code: "not_configured", status: 503 });
  const body = {
    items: [{ price_id: priceIdForPlan(plan, env), quantity: 1 }],
    custom_data: { clinicId: clinic?.id || null, plan },
    checkout: { settings: { success_url: `${siteUrl(env)}/pricing?checkout=success` } },
  };
  if (user?.email) body.customer = { email: user.email };
  if (clinic?.paddleCustomerId) body.customer_id = clinic.paddleCustomerId;
  return {
    url: `${paddleApiBase(env)}/transactions`,
    init: {
      method: "POST",
      headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  };
}

async function paddleFetch(url, init, fetchFn) {
  let res;
  try { res = await fetchFn(url, init); }
  catch (e) { throw new PaddleError(`Could not reach Paddle: ${e.message}`, { code: "network" }); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data?.error?.detail || data?.error?.code || `HTTP ${res.status}`;
    throw new PaddleError(`Paddle request failed: ${detail}`, { code: "paddle_api", status: 502 });
  }
  return data;
}

export async function createCheckout({ clinic, plan, user } = {}, env = process.env, fetchFn = fetch) {
  const { url, init } = buildCheckoutRequest({ clinic, plan, user }, env);
  const data = await paddleFetch(url, init, fetchFn);
  const checkoutUrl = data?.data?.checkout?.url;
  if (!checkoutUrl) throw new PaddleError("Paddle did not return a checkout URL.", { code: "no_checkout_url" });
  return { url: checkoutUrl, transactionId: data.data.id || null };
}

export async function createPortalSession({ customerId, subscriptionId } = {}, env = process.env, fetchFn = fetch) {
  if (!paddleConfigured(env) || !customerId) {
    throw new PaddleError("Subscription management is being set up — contact us to manage your subscription.", { code: "not_configured", status: 503 });
  }
  const data = await paddleFetch(
    `${paddleApiBase(env)}/customers/${encodeURIComponent(customerId)}/portal-sessions`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(subscriptionId ? { subscription_ids: [subscriptionId] } : {}),
    },
    fetchFn,
  );
  const url = data?.data?.urls?.general?.overview || data?.data?.url || null;
  if (!url) throw new PaddleError("Paddle did not return a portal URL.", { code: "no_portal_url" });
  return { url };
}

// Paddle-Signature header: "ts=<unix>;h1=<hex hmac-sha256 of `${ts}:${rawBody}`>"
export function verifyPaddleSignature(rawBody, signatureHeader, secret, now = Date.now()) {
  if (!secret || !signatureHeader) return false;
  const parts = {};
  for (const piece of String(signatureHeader).split(";")) {
    const i = piece.indexOf("=");
    if (i > 0) parts[piece.slice(0, i).trim()] = piece.slice(i + 1).trim();
  }
  const ts = Number(parts.ts);
  if (!Number.isFinite(ts) || !parts.h1) return false;
  if (Math.abs(now / 1000 - ts) > 5 * 60) return false; // stale / replayed
  const expected = crypto.createHmac("sha256", secret).update(`${parts.ts}:${rawBody}`).digest("hex");
  const a = Buffer.from(parts.h1, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function resolvePlan(data, env) {
  const fromCustom = data?.custom_data?.plan;
  if (PAID_PLAN_IDS.includes(fromCustom)) return fromCustom;
  for (const item of data?.items || []) {
    const plan = planForPriceId(item?.price?.id || item?.price_id, env);
    if (plan) return plan;
  }
  return null;
}
function findClinic(db, data) {
  const clinicId = data?.custom_data?.clinicId;
  if (clinicId) {
    const c = db.clinics.find((x) => x.id === clinicId);
    if (c) return c;
  }
  const subId = data?.subscription_id || (String(data?.id || "").startsWith("sub_") ? data.id : null);
  if (subId) {
    const c = db.clinics.find((x) => x.paddleSubscriptionId === subId);
    if (c) return c;
  }
  if (data?.customer_id) return db.clinics.find((x) => x.paddleCustomerId === data.customer_id) || null;
  return null;
}
// Paddle totals are strings in minor units ("900" = $9.00).
function amountMajor(data) {
  const raw = data?.details?.totals?.total ?? data?.totals?.total ?? data?.amount ?? null;
  if (raw == null) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n / 100 : null;
}
function recordPaymentEvent(db, event, data, clinic, status) {
  const entry = {
    id: `payevt_${crypto.randomBytes(8).toString("hex")}`,
    eventId: event.event_id || event.id || null,
    type: event.event_type || event.type,
    clinicId: clinic?.id || data?.custom_data?.clinicId || null,
    amount: amountMajor(data),
    currency: data?.currency_code || data?.details?.totals?.currency_code || "USD",
    status,
    transactionId: data?.transaction_id || (String(data?.id || "").startsWith("txn_") ? data.id : null),
    paddleSubscriptionId: data?.subscription_id || clinic?.paddleSubscriptionId || null,
    paddleCustomerId: data?.customer_id || clinic?.paddleCustomerId || null,
    createdAt: new Date().toISOString(),
  };
  db.paymentEvents.unshift(entry);
  db.paymentEvents = db.paymentEvents.slice(0, 500);
  return entry;
}

// Pure-ish webhook mutation on the db object. Returns
// { clinic, actions: [emailKind...], paymentEvent, duplicate?, ignored? }
// so the route can send emails after the mutation is persisted.
// Idempotent by event_id via db.processedEvents. No card data is stored.
export function handlePaddleEvent(db, event = {}, env = process.env) {
  db.paymentEvents ||= []; db.processedEvents ||= []; db.notifications ||= [];
  const eventId = event.event_id || event.id || null;
  const type = event.event_type || event.type || "";
  const data = event.data || {};
  const seen = db.processedEvents.some((e) => (typeof e === "string" ? e : e.id) === eventId);
  if (eventId && seen) return { clinic: null, actions: [], duplicate: true, ignored: true };
  if (eventId) {
    db.processedEvents.unshift({ id: eventId, type, processedAt: new Date().toISOString() });
    db.processedEvents = db.processedEvents.slice(0, 1000);
  }
  const clinic = findClinic(db, data);
  const actions = [];
  let paymentEvent = null;
  const now = new Date().toISOString();
  const plan = resolvePlan(data, env);

  const applyIds = () => {
    if (!clinic) return;
    if (data.customer_id) clinic.paddleCustomerId = data.customer_id;
    const subId = data.subscription_id || (String(data.id || "").startsWith("sub_") ? data.id : null);
    if (subId) clinic.paddleSubscriptionId = subId;
  };
  const cancelClinic = () => {
    if (!clinic) return;
    clinic.plan = "free";
    clinic.subscriptionStatus = "canceled";
    clinic.cancelAtPeriodEnd = false;
    clinic.planUpdatedAt = now;
    notify(db, clinic.id, "billing", "Subscription canceled", `${clinic.name} is back on the Free plan.`);
    actions.push("subscriptionCanceled");
  };

  switch (type) {
    case "subscription.created":
    case "subscription.activated":
    case "subscription.updated": {
      if (!clinic) break;
      applyIds();
      const status = data.status || "active";
      if (status === "canceled") { cancelClinic(); break; }
      if (plan) clinic.plan = plan;
      clinic.subscriptionStatus = ["active", "trialing", "past_due", "paused"].includes(status) ? status : "active";
      clinic.cancelAtPeriodEnd = data.scheduled_change?.action === "cancel";
      clinic.planUpdatedAt = now;
      break;
    }
    case "subscription.canceled": {
      if (!clinic) break;
      applyIds();
      // Scheduled or immediate: per spec the clinic returns to Free.
      cancelClinic();
      break;
    }
    case "transaction.completed": {
      if (clinic) {
        applyIds();
        if (plan) clinic.plan = plan;
        clinic.subscriptionStatus = "active";
        clinic.cancelAtPeriodEnd = false;
        clinic.planUpdatedAt = now;
        notify(db, clinic.id, "billing", "Payment received — plan active",
          `${clinic.name} is on the ${planById(clinic.plan)?.name || clinic.plan} plan.`);
        actions.push("paymentReceipt", "paymentOwnerNotify");
      }
      paymentEvent = recordPaymentEvent(db, event, data, clinic, "completed");
      break;
    }
    case "transaction.payment_failed": {
      if (clinic) {
        applyIds();
        clinic.subscriptionStatus = "past_due";
        clinic.planUpdatedAt = now;
        notify(db, clinic.id, "billing", "Payment failed", "We could not collect your subscription payment. Please update your payment method.");
        actions.push("paymentFailed");
      }
      paymentEvent = recordPaymentEvent(db, event, data, clinic, "failed");
      break;
    }
    case "adjustment.created":
    case "adjustment.updated": {
      const isRefund = data.action === "refund";
      paymentEvent = recordPaymentEvent(db, event, data, clinic, isRefund ? "refunded" : (data.status || "adjustment"));
      if (clinic && isRefund) {
        const amount = amountMajor(data);
        const planPrice = planById(clinic.plan)?.priceUSD || 0;
        const full = data.type === "full" || (amount != null && planPrice > 0 && amount >= planPrice);
        if (full) cancelClinic();
      }
      break;
    }
    default:
      return { clinic, actions, paymentEvent, ignored: true };
  }
  return { clinic, actions, paymentEvent, ignored: !clinic && !paymentEvent };
}
