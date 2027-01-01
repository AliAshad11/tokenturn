"use client";
async function openPaddleOverlay(transactionId, clientToken) {
  if (!transactionId || !clientToken) return false;
  for (let i = 0; i < 50 && !window.Paddle; i++) await new Promise(r => setTimeout(r, 200));
  if (!window.Paddle) return false;
  if (clientToken.startsWith("test_")) window.Paddle.Environment.set("sandbox");
  window.Paddle.Initialize({ token: clientToken });
  window.Paddle.Checkout.open({ transactionId });
  return true;
}

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { PLANS_DISPLAY, planName } from "./siteData";

const STATUS_LABEL = {
  active: "Active",
  trialing: "Trial",
  past_due: "Payment past due",
  paused: "Paused",
  canceled: "Cancelled",
  cancelled: "Cancelled",
  none: "No subscription",
};

async function postJson(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* non-JSON response */ }
  return { res, data };
}

export default function PricingPlans() {
  const { user, clinic } = useAuth();
  const [billing, setBilling] = useState(undefined); // undefined = not loaded yet
  const [busy, setBusy] = useState(""); // plan id, or "portal"
  const [notice, setNotice] = useState(null); // {kind: "ok"|"err"|"info", text}
  const [returned, setReturned] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("success") || params.get("checkout") === "success") setReturned(true);
  }, []);

  useEffect(() => {
    if (!user) { setBilling(null); return; }
    let cancelled = false;
    fetch("/api/billing/status")
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!cancelled) setBilling(r.ok ? data : null);
      })
      .catch(() => { if (!cancelled) setBilling(null); });
    return () => { cancelled = true; };
  }, [user]);

  const currentPlan = billing?.plan || clinic?.plan || "free";
  const subscriptionStatus = billing?.subscriptionStatus || null;
  const checkoutConfigured = billing?.configured;
  const isAdmin = user?.role === "admin";
  // A real, cancellable subscription exists only when Paddle created one.
  // Demo/admin-assigned paid plans have no Paddle subscription: nothing to
  // cancel, no charge — say so honestly instead of faking billing state.
  const hasPaddleSubscription = Boolean(billing?.hasPaddleSubscription);
  const subscribed = hasPaddleSubscription && currentPlan !== "free";
  const paidWithoutSubscription = currentPlan !== "free" && !hasPaddleSubscription && Boolean(billing);

  async function checkout(planId) {
    setBusy(planId);
    setNotice(null);
    try {
      const { res, data } = await postJson("/api/billing/checkout", { plan: planId });
      if (res.ok && await openPaddleOverlay(data.transactionId, data.clientToken)) {
        setNotice({ kind: "info", text: "Paddle checkout opened. Your plan unlocks automatically after payment is confirmed." });
        setBusy("");
        return;
      }
      if (res.ok && data.url) {
        window.location.assign(data.url);
        return;
      }
      if (res.status === 503) {
        setNotice({ kind: "info", text: "Checkout is being set up — please contact us and we will help you subscribe." });
      } else if (res.status === 401) {
        setNotice({ kind: "err", text: "Please log in as your clinic admin first, then subscribe." });
      } else if (res.status === 403) {
        setNotice({ kind: "err", text: "Only your clinic admin can subscribe. Please ask your admin to open this page." });
      } else {
        setNotice({ kind: "err", text: data.error || "Checkout could not be started. Please try again." });
      }
    } catch {
      setNotice({ kind: "err", text: "Network error. Please check your connection and try again." });
    }
    setBusy("");
  }

  async function openPortal() {
    setBusy("portal");
    setNotice(null);
    try {
      const { res, data } = await postJson("/api/billing/portal");
      if (res.ok && data.url) {
        window.location.assign(data.url);
        return;
      }
      if (res.status === 503) {
        setNotice({ kind: "info", text: "The billing portal is being set up — please contact us to manage your subscription." });
      } else if (res.status === 401) {
        setNotice({ kind: "err", text: "Please log in as your clinic admin first." });
      } else if (res.status === 403) {
        setNotice({ kind: "err", text: "Only your clinic admin can manage the subscription." });
      } else {
        setNotice({ kind: "err", text: data.error || "The billing portal could not be opened. Please try again." });
      }
    } catch {
      setNotice({ kind: "err", text: "Network error. Please check your connection and try again." });
    }
    setBusy("");
  }

  function planButton(p) {
    if (user === undefined) {
      return <button className="btn btn-ghost" disabled aria-label="Loading your account">Loading…</button>;
    }
    if (p.id === "free") {
      if (!user) return <Link className="btn btn-ghost" href="/signup">Start free</Link>;
      if (currentPlan === "free") return <button className="btn btn-ghost" disabled>Current plan</button>;
      if (subscribed && isAdmin) {
        return (
          <button className="btn btn-ghost" onClick={openPortal} disabled={busy !== ""}>
            {busy === "portal" ? <><span className="spinner" aria-hidden="true" /> Opening…</> : "Cancel paid plan"}
          </button>
        );
      }
      return <button className="btn btn-ghost" disabled>Not your current plan</button>;
    }
    if (!user) return <Link className="btn btn-amber" href="/signup">Sign up to subscribe</Link>;
    if (currentPlan === p.id) return <button className="btn btn-ghost" disabled>Current plan</button>;
    if (!isAdmin) return <button className="btn btn-ghost" disabled>Clinic admin only</button>;
    if (checkoutConfigured === false) return <button className="btn btn-ghost" disabled>Checkout being set up</button>;
    const label = currentPlan === "free" ? `Subscribe to ${p.name}` : `Switch to ${p.name}`;
    return (
      <button className="btn btn-amber" onClick={() => checkout(p.id)} disabled={busy !== ""}>
        {busy === p.id ? <><span className="spinner" aria-hidden="true" /> Opening checkout…</> : label}
      </button>
    );
  }

  return (
    <>
      {returned && (
        <p className="alert alert-ok" role="status">
          Thank you. If your payment completed, your plan updates here shortly — refresh this page in a
          moment if it has not changed yet.
        </p>
      )}
      {user && clinic && (
        <p className="alert alert-info" role="status">
          Your clinic ({clinic.name}) is on the <strong>{planName(currentPlan)}</strong> plan
          {hasPaddleSubscription && subscriptionStatus ? <> · subscription: <strong>{STATUS_LABEL[subscriptionStatus] || subscriptionStatus}</strong></> : null}
          {paidWithoutSubscription ? <> · no Paddle subscription — this plan is {clinic.demo ? "the demo plan" : "assigned by TokenTurn"}, so there is no charge and nothing to cancel</> : null}
          {isAdmin && checkoutConfigured === false ? <>. Checkout is being set up — <Link href="/contact">contact us</Link> and we will help you subscribe</> : null}.
          {subscribed && (
            <>
              {" "}
              <button className="btn btn-ghost btn-small" onClick={openPortal} disabled={busy !== ""} style={{ marginLeft: 8 }}>
                {busy === "portal" ? <><span className="spinner" aria-hidden="true" /> Opening…</> : "Manage subscription"}
              </button>
            </>
          )}
        </p>
      )}
      {user && !isAdmin && (
        <p className="alert alert-info" role="status">
          You are logged in as {user.role}. Only your clinic admin can subscribe or manage billing —
          please ask your admin to open this page.
        </p>
      )}
      {notice && (
        <p className={`alert ${notice.kind === "err" ? "alert-err" : notice.kind === "ok" ? "alert-ok" : "alert-info"}`} role={notice.kind === "err" ? "alert" : "status"}>
          {notice.text} {notice.kind === "info" && <Link href="/contact">Contact us</Link>}
        </p>
      )}

      <div className="pricing-grid" style={{ marginTop: 28 }}>
        {PLANS_DISPLAY.map((p) => (
          <article className={`card${p.featured ? " plan-featured" : ""}`} key={p.id}>
            {p.featured && <span className="plan-flag">Most popular</span>}
            <h2 style={{ marginTop: 0, fontSize: "1.5rem" }}>{p.name}</h2>
            <p className="price-amount">
              ${p.priceUSD}
              <small>{p.priceUSD ? " / month (USD)" : " forever"}</small>
            </p>
            <p>{p.tagline}</p>
            <ul className="plan-features">
              {p.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
            {p.comingSoon && (
              <>
                <p className="hint" style={{ marginBottom: 4 }}><strong>Coming soon</strong> (not included yet):</p>
                <ul className="coming-soon plan-features" style={{ marginTop: 0 }}>
                  {p.comingSoon.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </>
            )}
            {planButton(p)}
          </article>
        ))}
      </div>

      <section className="card" style={{ marginTop: 30 }} aria-labelledby="billing-heading">
        <h2 id="billing-heading" style={{ marginTop: 0, fontSize: "1.4rem" }}>How billing works</h2>
        <ul>
          <li><strong>Payments by Paddle.</strong> Subscriptions are sold through Paddle, our merchant of record. Checkout happens on Paddle&rsquo;s hosted page; Paddle handles payment, receipts and taxes. TokenTurn never sees or stores your card details.</li>
          <li><strong>Auto-renewal.</strong> Paid plans renew automatically every month at the same price until you cancel. Prices are in USD; taxes may apply depending on your country and are shown at checkout.</li>
          <li><strong>Cancel anytime.</strong> Use the &ldquo;Manage subscription&rdquo; button above (it opens Paddle&rsquo;s billing portal). Your plan stays active until the end of the month you have paid for, then returns to Free. Your clinic data is not deleted.</li>
          <li><strong>Refunds.</strong> We offer a 14-day goodwill refund on your first subscription payment. Read the full <Link href="/refund-policy">refund policy</Link>.</li>
          <li><strong>Free stays free.</strong> The Free plan needs no card and does not expire.</li>
        </ul>
        {!user && user !== undefined && (
          <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn btn-amber" href="/signup">Create your clinic free</Link>
            <Link className="btn btn-ghost" href="/login">Log in</Link>
          </p>
        )}
      </section>
    </>
  );
}
