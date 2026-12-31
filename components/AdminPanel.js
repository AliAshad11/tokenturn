"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PLANS_DISPLAY, planName } from "./siteData";

const fmtDate = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};
const pick = (obj, keys) => {
  for (const k of keys) if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k];
  return undefined;
};
const cellText = (v) => {
  if (v === undefined || v === null || v === "") return "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};
const humanize = (key) => key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());

function StatusBadge({ value }) {
  if (!value) return <span className="badge badge-grey">—</span>;
  const v = String(value).toLowerCase();
  const cls = ["active", "paid", "sent", "delivered", "completed", "succeeded", "success"].includes(v)
    ? "badge-green"
    : ["past_due", "pending", "trialing", "paused"].includes(v)
      ? "badge-amber"
      : ["canceled", "cancelled", "failed", "error", "bounced", "disabled"].includes(v)
        ? "badge-urgent"
        : "";
  return <span className={`badge ${cls}`}>{String(value).replace(/_/g, " ")}</span>;
}

function EmptyRow({ text }) {
  return <div className="empty empty-small"><p><strong>{text}</strong></p></div>;
}

export default function AdminPanel() {
  const [state, setState] = useState({ phase: "loading" }); // loading | forbidden | unauthorized | error | ready
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState("");

  const showToast = (text, ok) => { setToast({ text, ok }); setTimeout(() => setToast(null), 6000); };

  const load = useCallback(async () => {
    setState((s) => (s.phase === "ready" ? s : { phase: "loading" }));
    try {
      const res = await fetch("/api/admin/overview");
      const body = await res.json().catch(() => ({}));
      if (res.status === 403) { setState({ phase: "forbidden" }); return; }
      if (res.status === 401) { setState({ phase: "unauthorized" }); return; }
      if (!res.ok) { setState({ phase: "error", message: body.error || `Request failed (${res.status}).` }); return; }
      setData(body);
      setState({ phase: "ready" });
    } catch {
      setState({ phase: "error", message: "Network error. Please check your connection and try again." });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function patchClinic(clinic, patch, successText) {
    setBusy(clinic.id);
    try {
      const res = await fetch(`/api/admin/clinics/${encodeURIComponent(clinic.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(body.error || "Could not update this clinic.", false);
      } else {
        setData((d) => ({
          ...d,
          clinics: (d.clinics || []).map((c) => (c.id === clinic.id ? { ...c, ...patch, ...(body.clinic || {}) } : c)),
        }));
        showToast(successText, true);
      }
    } catch {
      showToast("Network error. The clinic was not updated.", false);
    }
    setBusy("");
  }

  const clinics = data?.clinics || [];
  const users = data?.users || [];
  const paymentEvents = data?.paymentEvents || [];
  const messages = data?.messages || [];
  const emailLog = data?.emailLog || [];
  const totals = data?.totals || {};
  const clinicNameById = useMemo(() => Object.fromEntries(clinics.map((c) => [c.id, c.name])), [clinics]);

  const q = filter.trim().toLowerCase();
  const shownClinics = q ? clinics.filter((c) => JSON.stringify(c).toLowerCase().includes(q)) : clinics;
  const shownUsers = q ? users.filter((u) => JSON.stringify(u).toLowerCase().includes(q)) : users;

  if (state.phase === "loading") {
    return (
      <div aria-label="Loading admin overview">
        <div className="stats">{[1, 2, 3, 4].map((i) => <div className="skeleton" key={i} style={{ height: 92 }} />)}</div>
        <div className="skeleton" style={{ height: 240 }} />
      </div>
    );
  }
  if (state.phase === "unauthorized") {
    return (
      <div className="card" style={{ maxWidth: 640 }}>
        <h2 style={{ marginTop: 0 }}>Please log in</h2>
        <p>The platform admin panel is only available to the TokenTurn platform admin. Log in with the platform admin account to continue.</p>
        <p><Link className="btn btn-amber" href="/login">Log in</Link></p>
      </div>
    );
  }
  if (state.phase === "forbidden") {
    return (
      <div className="card" style={{ maxWidth: 640 }}>
        <h2 style={{ marginTop: 0 }}>Platform admins only</h2>
        <p>
          You are logged in, but this account is not the TokenTurn platform admin, so the platform panel is
          not available. If you run a clinic, your queue, team and settings are in your dashboard.
        </p>
        <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link className="btn btn-amber" href="/dashboard">Go to dashboard</Link>
          <Link className="btn btn-ghost" href="/">Back to home</Link>
        </p>
      </div>
    );
  }
  if (state.phase === "error") {
    return (
      <div className="card" style={{ maxWidth: 640 }}>
        <h2 style={{ marginTop: 0 }}>Could not load the admin overview</h2>
        <p className="alert alert-err" role="alert">{state.message}</p>
        <p><button className="btn btn-amber" onClick={load}>Try again</button></p>
      </div>
    );
  }

  const totalEntries = Object.entries(totals).filter(([, v]) => ["number", "string"].includes(typeof v));

  return (
    <>
      <div className="toolbar" style={{ alignItems: "center" }}>
        <input
          type="search" placeholder="Filter clinics and users by name, email, plan…"
          aria-label="Filter clinics and users" value={filter} onChange={(e) => setFilter(e.target.value)}
        />
        <button className="btn btn-ghost" onClick={load} style={{ flex: "0 0 auto" }}>Refresh</button>
      </div>

      <section aria-labelledby="admin-totals">
        <h2 id="admin-totals" className="sr-only">Totals</h2>
        {totalEntries.length ? (
          <div className="stats">
            {totalEntries.slice(0, 8).map(([key, value]) => (
              <div className="stat" key={key}>
                <strong>{typeof value === "number" ? value.toLocaleString() : value}</strong>
                <span>{humanize(key)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="stats">
            <div className="stat"><strong>{clinics.length}</strong><span>Clinics</span></div>
            <div className="stat"><strong>{users.length}</strong><span>Users</span></div>
            <div className="stat"><strong>{paymentEvents.length}</strong><span>Payment events</span></div>
            <div className="stat"><strong>{messages.length}</strong><span>Messages</span></div>
          </div>
        )}
      </section>

      <section className="admin-section" aria-labelledby="admin-clinics">
        <h2 id="admin-clinics">Clinics ({shownClinics.length})</h2>
        <p className="hint">Change a clinic&rsquo;s plan or disable/enable it. Changes apply immediately.</p>
        {shownClinics.length === 0 ? (
          <EmptyRow text={q ? "No clinics match your filter." : "No clinics yet."} />
        ) : (
          <div className="card table-wrap" style={{ padding: 8 }}>
            <table className="table">
              <thead>
                <tr><th>Clinic</th><th>Plan</th><th>Subscription</th><th>Users</th><th>Created</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {shownClinics.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name || "—"}</strong><br /><span className="hint">{c.id}</span></td>
                    <td>
                      <span className="admin-actions">
                        <select
                          aria-label={`Plan for ${c.name || c.id}`}
                          value={PLANS_DISPLAY.some((p) => p.id === c.plan) ? c.plan : "free"}
                          disabled={busy === c.id}
                          onChange={(e) => patchClinic(c, { plan: e.target.value }, `${c.name || "Clinic"} moved to ${planName(e.target.value)}.`)}
                        >
                          {PLANS_DISPLAY.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </span>
                    </td>
                    <td><StatusBadge value={c.subscriptionStatus} /></td>
                    <td className="num">{c.userCount ?? "—"}</td>
                    <td>{fmtDate(c.createdAt)}</td>
                    <td>{c.disabled ? <span className="badge badge-urgent">Disabled</span> : <span className="badge badge-green">Enabled</span>}</td>
                    <td>
                      {c.disabled ? (
                        <button className="btn btn-small" disabled={busy === c.id}
                          onClick={() => patchClinic(c, { disabled: false }, `${c.name || "Clinic"} enabled.`)}>
                          {busy === c.id ? "Saving…" : "Enable"}
                        </button>
                      ) : (
                        <button className="btn btn-danger btn-small" disabled={busy === c.id}
                          onClick={() => {
                            if (window.confirm(`Disable ${c.name || "this clinic"}? Its team will lose access until you enable it again.`)) {
                              patchClinic(c, { disabled: true }, `${c.name || "Clinic"} disabled.`);
                            }
                          }}>
                          {busy === c.id ? "Saving…" : "Disable"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section" aria-labelledby="admin-users">
        <h2 id="admin-users">Users ({shownUsers.length})</h2>
        {shownUsers.length === 0 ? (
          <EmptyRow text={q ? "No users match your filter." : "No users yet."} />
        ) : (
          <div className="card table-wrap" style={{ padding: 8 }}>
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Clinic</th></tr></thead>
              <tbody>
                {shownUsers.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name || "—"}</strong></td>
                    <td>{u.email || "—"}</td>
                    <td><span className="badge">{u.role || "—"}</span></td>
                    <td>{clinicNameById[u.clinicId] || u.clinicId || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section" aria-labelledby="admin-payments">
        <h2 id="admin-payments">Payment events ({paymentEvents.length})</h2>
        <p className="hint">Subscription events received from Paddle, newest data as returned by the server.</p>
        {paymentEvents.length === 0 ? (
          <EmptyRow text="No payment events yet. They will appear here when Paddle sends subscription events." />
        ) : (
          <div className="card table-wrap" style={{ padding: 8 }}>
            <table className="table">
              <thead><tr><th>Date</th><th>Event</th><th>Clinic</th><th>Plan</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {paymentEvents.map((ev, i) => {
                  const amount = pick(ev, ["amount", "total", "price"]);
                  const currency = pick(ev, ["currency", "currencyCode"]);
                  return (
                    <tr key={ev.id || i}>
                      <td>{fmtDate(pick(ev, ["createdAt", "occurredAt", "date", "timestamp"]))}</td>
                      <td>{cellText(pick(ev, ["type", "eventType", "event", "name"]))}</td>
                      <td>{clinicNameById[pick(ev, ["clinicId"])] || cellText(pick(ev, ["clinicName", "clinicId"]))}</td>
                      <td>{cellText(pick(ev, ["plan", "planId"]) ? planName(pick(ev, ["plan", "planId"])) : undefined)}</td>
                      <td className="num">{amount === undefined ? "—" : `${amount}${currency ? ` ${currency}` : ""}`}</td>
                      <td><StatusBadge value={pick(ev, ["status", "subscriptionStatus"])} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section" aria-labelledby="admin-messages">
        <h2 id="admin-messages">Contact messages ({messages.length})</h2>
        {messages.length === 0 ? (
          <EmptyRow text="No contact messages yet." />
        ) : (
          <div className="card table-wrap" style={{ padding: 8 }}>
            <table className="table">
              <thead><tr><th>Date</th><th>From</th><th>Subject</th><th>Message</th><th>Status</th></tr></thead>
              <tbody>
                {messages.map((m, i) => (
                  <tr key={m.id || i}>
                    <td>{fmtDate(pick(m, ["createdAt", "date"]))}</td>
                    <td><strong>{cellText(m.name)}</strong><br /><span className="hint">{cellText(m.email)}</span></td>
                    <td>{cellText(m.subject)}</td>
                    <td style={{ maxWidth: 360 }}>{cellText(m.message)}</td>
                    <td>{m.read ? <span className="badge badge-grey">Read</span> : <span className="badge badge-amber">New</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section" aria-labelledby="admin-email">
        <h2 id="admin-email">Email log ({emailLog.length})</h2>
        {emailLog.length === 0 ? (
          <EmptyRow text="No emails logged yet. Password resets and other account emails will appear here." />
        ) : (
          <div className="card table-wrap" style={{ padding: 8 }}>
            <table className="table">
              <thead><tr><th>Date</th><th>To</th><th>Subject / type</th><th>Status</th><th>Detail</th></tr></thead>
              <tbody>
                {emailLog.map((e, i) => (
                  <tr key={e.id || i}>
                    <td>{fmtDate(pick(e, ["createdAt", "sentAt", "date"]))}</td>
                    <td>{cellText(pick(e, ["to", "email", "recipient"]))}</td>
                    <td>{cellText(pick(e, ["subject", "type", "template", "kind"]))}</td>
                    <td><StatusBadge value={pick(e, ["status", "state"])} /></td>
                    <td style={{ maxWidth: 320 }}>{cellText(pick(e, ["error", "detail", "message"]))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {toast && <div className={`toast ${toast.ok ? "toast-ok" : "toast-err"}`} role="status" aria-live="polite">{toast.text}</div>}
    </>
  );
}
