"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PLANS, planById, formatPKR } from "@/lib/plans";

const statusBadge = { pending: "badge-amber", approved: "badge-green", rejected: "badge-urgent" };
const methodLabel = (m) => (m === "jazzcash" ? "JazzCash" : "Bank transfer");
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

function CopyRow({ label, value }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  async function copy() {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setCopied(false); }
  }
  return (
    <div className="pay-row">
      <span><strong>{label}:</strong> <span className="pay-value">{value}</span></span>
      <button type="button" className="btn btn-ghost btn-small" onClick={copy} aria-label={`Copy ${label}`}>{copied ? "Copied ✓" : "Copy"}</button>
    </div>
  );
}

export default function Pricing() {
  const [me, setMe] = useState(undefined); // undefined = loading
  const [clinic, setClinic] = useState(null);
  const [info, setInfo] = useState(null);
  const [requests, setRequests] = useState([]);
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState("");
  const [form, setForm] = useState({ plan: "pro", method: "bank", transactionId: "", senderName: "", senderPhone: "", note: "" });
  const [errors, setErrors] = useState({});

  const showToast = (text, ok) => { setToast({ text, ok }); setTimeout(() => setToast(null), 6000); };

  const loadRequests = useCallback(async () => {
    try {
      const r = await fetch("/api/billing/payment-requests");
      if (r.ok) { const d = await r.json(); setRequests(d.requests || []); setIsPlatformAdmin(Boolean(d.isPlatformAdmin)); }
    } catch {}
  }, []);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then(async (d) => {
      setMe(d.user); setClinic(d.clinic);
      if (d.user?.role === "admin") {
        try {
          const r = await fetch("/api/billing/payment-info");
          if (r.ok) { const infoData = await r.json(); setInfo(infoData); setIsPlatformAdmin(Boolean(infoData.isPlatformAdmin)); }
        } catch {}
        loadRequests();
      }
    }).catch(() => setMe(null));
  }, [loadRequests]);

  async function submitPayment(e) {
    e.preventDefault();
    setBusy("submit"); setErrors({});
    try {
      const res = await fetch("/api/billing/payment-request", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setErrors(data.errors || {}); showToast(data.error || "Could not submit payment proof.", false); }
      else {
        showToast(data.message, true);
        setForm({ ...form, transactionId: "", note: "" });
        loadRequests();
      }
    } catch { showToast("Network error. Please try again.", false); }
    setBusy("");
  }

  async function review(request, status) {
    setBusy(request.id + status);
    try {
      const res = await fetch(`/api/billing/payment-requests/${request.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) showToast(data.error || "Could not review this request.", false);
      else { showToast(data.message, true); if (data.clinic?.id === clinic?.id) setClinic(data.clinic); loadRequests(); }
    } catch { showToast("Network error. Please try again.", false); }
    setBusy("");
  }

  const chosenPlan = planById(form.plan);
  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    "aria-invalid": errors[name] ? "true" : undefined,
  });
  const fieldError = (name) => errors[name] && <p className="field-error" role="alert">{errors[name]}</p>;

  return (
    <div className="wrap section">
      <p className="eyebrow">Pricing</p>
      <h1>Simple plans for growing clinics.</h1>
      <p className="lead">Pay directly by <strong>bank transfer or JazzCash</strong> — no card needed. Send the amount, submit your transaction ID below, and your plan is activated once the payment is verified.</p>
      {clinic && <p className="triage" role="status">Your clinic ({clinic.name}) is currently on the <strong>{planById(clinic.plan)?.name || clinic.plan || "Free"}</strong> plan.</p>}

      <div className="pricing-grid" style={{ marginTop: 28 }}>
        {PLANS.map((p) => (
          <article className="card" key={p.id}>
            <h2 style={{ marginTop: 0 }}>{p.name}</h2>
            <p style={{ fontSize: "2rem", fontWeight: 900, margin: "6px 0" }}>{p.pricePKR === 0 ? "Rs 0" : `${formatPKR(p.pricePKR)}/mo`}</p>
            <ul>{p.features.map((f) => <li key={f} style={{ marginBottom: 8 }}>{f}</li>)}</ul>
            {p.comingSoon && (<><p className="hint" style={{ marginBottom: 4 }}><strong>Coming soon</strong> (not included yet):</p>
            <ul className="coming-soon">{p.comingSoon.map((f) => <li key={f}>{f}</li>)}</ul></>)}
            {clinic?.plan === p.id
              ? <button className="btn btn-ghost" disabled>Current plan</button>
              : p.pricePKR === 0
                ? <Link className="btn btn-ghost" href="/signup">Start free</Link>
                : <button className="btn btn-amber" onClick={() => { setForm({ ...form, plan: p.id }); document.getElementById("pay")?.scrollIntoView({ behavior: "smooth" }); }}>Subscribe to {p.name}</button>}
          </article>
        ))}
      </div>

      <section id="pay" className="card" style={{ marginTop: 28 }} aria-labelledby="pay-heading">
        <h2 id="pay-heading" style={{ marginTop: 0 }}>Pay via bank transfer / JazzCash</h2>
        {me === undefined && <div className="skeleton" style={{ height: 80 }} aria-label="Loading payment options" />}
        {me === null && (
          <>
            <p>Please sign up or log in as your clinic admin first — payment details and the submission form appear here once you are logged in, so your payment is linked to your clinic.</p>
            <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link className="btn btn-amber" href="/signup">Sign up free</Link>
              <Link className="btn btn-ghost" href="/login">Log in</Link>
            </p>
          </>
        )}
        {me && me.role !== "admin" && <p>Only your clinic admin can subscribe and submit payment proof. Please ask your admin to open this page.</p>}
        {me?.role === "admin" && (
          <>
            {info && !info.configured && (
              <p className="triage" role="status">Online payment details are being set up. Please <Link href="/contact">contact us</Link> to subscribe and we will share the bank/JazzCash details directly.</p>
            )}
            <div className="pay-layout">
            <div>
            {info?.configured && (
              <div className="pay-details">
                <div>
                  <h3>Bank transfer</h3>
                  <CopyRow label="Bank" value={info.bank.bankName} />
                  <CopyRow label="Account title" value={info.bank.accountTitle} />
                  <CopyRow label="Account number" value={info.bank.accountNumber} />
                  <CopyRow label="IBAN" value={info.bank.iban} />
                </div>
                <div>
                  <h3>JazzCash</h3>
                  <CopyRow label="JazzCash number" value={info.jazzcash.number} />
                  <p className="hint">Send the exact plan amount, then submit the transaction ID from your receipt in the form. Keep your receipt until the plan is activated.</p>
                </div>
              </div>
            )}
            </div>
            <form onSubmit={submitPayment} noValidate style={{ marginTop: 22 }}>
              <h3>Submit payment proof</h3>
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="pay-plan">Plan</label>
                  <select id="pay-plan" {...field("plan")}>
                    {PLANS.filter((p) => p.pricePKR > 0).map((p) => (
                      <option key={p.id} value={p.id}>{p.name} — {formatPKR(p.pricePKR)}/month</option>
                    ))}
                  </select>
                  {fieldError("plan")}
                  {chosenPlan && <p className="hint">Amount to send: <strong>{formatPKR(chosenPlan.pricePKR)}</strong></p>}
                </div>
                <div className="field">
                  <label htmlFor="pay-method">Payment method</label>
                  <select id="pay-method" {...field("method")}>
                    <option value="bank">Bank transfer</option>
                    <option value="jazzcash">JazzCash</option>
                  </select>
                  {fieldError("method")}
                </div>
                <div className="field">
                  <label htmlFor="pay-tx">Transaction ID</label>
                  <input id="pay-tx" placeholder="e.g. TID from your bank/JazzCash receipt" autoComplete="off" {...field("transactionId")} />
                  {fieldError("transactionId")}
                </div>
                <div className="field">
                  <label htmlFor="pay-sender">Sender name</label>
                  <input id="pay-sender" placeholder="Name on the sending account" autoComplete="name" {...field("senderName")} />
                  {fieldError("senderName")}
                </div>
                <div className="field">
                  <label htmlFor="pay-phone">Sender phone (optional)</label>
                  <input id="pay-phone" placeholder="03xx xxxxxxx" autoComplete="tel" {...field("senderPhone")} />
                  {fieldError("senderPhone")}
                </div>
                <div className="field">
                  <label htmlFor="pay-note">Note (optional)</label>
                  <input id="pay-note" placeholder="Anything we should know?" {...field("note")} />
                </div>
              </div>
              <button className="btn btn-amber" type="submit" disabled={busy === "submit"}>
                {busy === "submit" ? "Submitting…" : "Submit payment proof"}
              </button>
              <p className="hint" style={{ marginTop: 10 }}>Your plan is activated after we confirm the money has arrived — usually within a few hours on working days. You will get a notification in your dashboard.</p>
            </form>
            </div>
          </>
        )}
      </section>

      {me?.role === "admin" && requests.length > 0 && (
        <section className="card" style={{ marginTop: 28 }} aria-labelledby="requests-heading">
          <h2 id="requests-heading" style={{ marginTop: 0 }}>{isPlatformAdmin ? "Payment review queue (platform admin)" : "Your payment requests"}</h2>
          {isPlatformAdmin && <p className="hint">Approve only after confirming the amount in your bank/JazzCash account. Approval activates the clinic plan immediately.</p>}
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead><tr><th>Date</th>{isPlatformAdmin && <th>Clinic</th>}<th>Plan</th><th>Amount</th><th>Method</th><th>Transaction ID</th><th>Sender</th><th>Status</th>{isPlatformAdmin && <th>Review</th>}</tr></thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td>{fmtDate(r.createdAt)}</td>
                    {isPlatformAdmin && <td>{r.clinicName}</td>}
                    <td>{planById(r.plan)?.name || r.plan}</td>
                    <td>{formatPKR(r.amount)}</td>
                    <td>{methodLabel(r.method)}</td>
                    <td className="pay-value">{r.transactionId}</td>
                    <td>{r.senderName}{r.senderPhone ? <><br /><span className="hint">{r.senderPhone}</span></> : null}{r.note ? <><br /><span className="hint">{r.note}</span></> : null}</td>
                    <td><span className={`badge ${statusBadge[r.status] || ""}`}>{r.status}</span></td>
                    {isPlatformAdmin && (
                      <td>
                        {r.status === "pending" ? (
                          <span style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <button className="btn btn-small" disabled={busy.startsWith(r.id)} onClick={() => review(r, "approved")}>{busy === r.id + "approved" ? "Approving…" : "Approve"}</button>
                            <button className="btn btn-ghost btn-small" disabled={busy.startsWith(r.id)} onClick={() => review(r, "rejected")}>{busy === r.id + "rejected" ? "Rejecting…" : "Reject"}</button>
                          </span>
                        ) : <span className="hint">{fmtDate(r.reviewedAt)}</span>}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {toast && <div className={`toast ${toast.ok ? "toast-ok" : "toast-err"}`} role="status" aria-live="polite">{toast.text}</div>}
    </div>
  );
}
