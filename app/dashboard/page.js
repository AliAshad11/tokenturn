"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icons";
import Link from "next/link";
import { VISIT_TYPES, suggestPriority } from "@/lib/smart";

const visitLabel = (id) => VISIT_TYPES.find((v) => v.id === id)?.label || id;
const time = (iso) => iso ? new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "—";

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [clinic, setClinic] = useState(null);
  const [patients, setPatients] = useState(null);
  const [summary, setSummary] = useState(null);
  const [messages, setMessages] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [notes, setNotes] = useState({});
  const [form, setForm] = useState({ name: "", phone: "", reason: "", visitType: "general", priority: "normal" });
  const [priorityTouched, setPriorityTouched] = useState(false);
  const [busy, setBusy] = useState(false);

  const callNext = useRef(null);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.defaultPrevented || event.repeat || event.isComposing ||
          event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (event.key !== "n" && event.key !== "N") return;
      if (event.target.isContentEditable || event.target.closest?.("input, textarea, select, [role=textbox], dialog")) return;
      // Use the native button so loading and queue state also gate the shortcut.
      callNext.current?.click();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const showToast = (text, ok = true) => { setToast({ text, ok }); setTimeout(() => setToast(null), 4200); };

  const load = useCallback(async () => {
    const meRes = await fetch("/api/auth/me"); const meData = await meRes.json();
    setMe(meData.user); setClinic(meData.clinic);
    if (!meData.user) { setPatients([]); return; }
    const [pRes, sRes] = await Promise.all([fetch("/api/patients"), fetch("/api/summary")]);
    const pData = await pRes.json(); const sData = await sRes.json();
    setPatients(pData.patients || []); if (pData.clinic) setClinic(pData.clinic);
    setSummary(sData.summary || null);
    const nRes = await fetch("/api/notifications"); const nData = await nRes.json();
    setNotifications(nData.notifications || []);
    if (meData.user.role === "admin") {
      const mRes = await fetch("/api/messages"); const mData = await mRes.json();
      setMessages(mData.messages || []);
      const aRes = await fetch("/api/analytics"); const aData = await aRes.json();
      setAnalyticsData(aData.analytics || null);
    }
  }, []);

  useEffect(() => { load().catch(() => showToast("Could not load the queue.", false)); }, [load]);
  useEffect(() => { const t = setInterval(() => load().catch(() => {}), 8000); return () => clearInterval(t); }, [load]);

  const triage = useMemo(() => suggestPriority(form.reason), [form.reason]);
  useEffect(() => { if (!priorityTouched) setForm((f) => ({ ...f, priority: triage.priority })); }, [triage.priority, priorityTouched]);

  async function api(url, options, success) {
    setBusy(true);
    try {
      const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { showToast(data.error || "Something went wrong.", false); return null; }
      if (success) showToast(success);
      await load();
      return data;
    } catch { showToast("Network error. Please try again.", false); return null; }
    finally { setBusy(false); }
  }

  async function addPatient(e) {
    e.preventDefault();
    const data = await api("/api/patients", { method: "POST", body: JSON.stringify(form) });
    if (data?.patient) {
      showToast(`Token ${data.patient.token} issued for ${data.patient.name}.`);
      setForm({ name: "", phone: "", reason: "", visitType: "general", priority: "normal" });
      setPriorityTouched(false);
    }
  }
  async function saveEdit(e) {
    e.preventDefault();
    const data = await api(`/api/patients/${editing.id}`, { method: "PATCH", body: JSON.stringify(editing) }, "Patient updated.");
    if (data) setEditing(null);
  }

  if (patients === null) return (<div className="wrap section" aria-busy="true"><div className="skeleton" style={{ height: 44, maxWidth: 340, marginBottom: 18 }} /><div className="stats">{[0,1,2,3].map((i) => <div className="skeleton" key={i} style={{ height: 92 }} />)}</div><div className="dash-grid"><div className="skeleton" style={{ height: 320 }} /><div>{[0,1,2].map((i) => <div className="skeleton" key={i} style={{ height: 96, marginBottom: 12 }} />)}</div></div><p className="hint">Loading your queue…</p></div>);
  if (!me) return (<div className="wrap section"><div className="empty"><h1>Please log in</h1><p>Your clinic queue is waiting behind a login.</p><p><Link className="btn btn-amber" href="/login">Log in</Link>{" "}<Link className="btn btn-ghost" href="/signup">Create your clinic</Link></p></div></div>);

  const waiting = patients.filter((p) => p.status === "waiting");
  const current = patients.find((p) => p.status === "in-consultation");
  const done = patients.filter((p) => p.status === "done");
  const visible = patients.filter((p) => {
    if (filter !== "all" && p.status !== filter) return false;
    const q = search.toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.token.toLowerCase().includes(q) || p.reason.toLowerCase().includes(q);
  });
  const canManage = ["admin", "receptionist"].includes(me.role);

  return (
    <div className="wrap">
      <div className="dash-head">
        <div>
          <p className="eyebrow">{clinic?.name || "Your clinic"} · {me.role}</p>
          <h1 style={{ margin: 0 }}>Today's queue</h1>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn btn-ghost" href={`/display?clinic=${clinic?.id || "demo-clinic"}`}>Open waiting-room display</Link>
          <button ref={callNext} aria-keyshortcuts="N" className="btn btn-amber" disabled={busy || !waiting.length || Boolean(current)} onClick={() => api("/api/patients/call-next", { method: "POST" }, "Next patient called.")}>Call next patient <kbd>N</kbd></button>
        </div>
      </div>

      <section className="stats" aria-label="Queue statistics">
        <div className="stat"><strong>{waiting.length}</strong><span>Waiting</span></div>
        <div className="stat"><strong>{current ? current.token : "—"}</strong><span>Now serving</span></div>
        <div className="stat"><strong>{done.length}</strong><span>Seen today</span></div>
        <div className="stat"><strong>{summary ? `${summary.avgWait} min` : "—"}</strong><span>Average wait</span></div>
      </section>

      <div className="dash-grid">
        <div>
          {canManage ? (
            <form className="card" onSubmit={addPatient} style={{ marginBottom: 22 }}>
              <h2 style={{ marginTop: 0 }}>Add walk-in patient</h2>
              <div className="field"><label htmlFor="pname">Patient name *</label><input id="pname" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Fatima Noor" /></div>
              <div className="field"><label htmlFor="pphone">Phone (optional)</label><input id="pphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 300 1234567" /></div>
              <div className="field"><label htmlFor="preason">Reason for visit *</label><input id="preason" required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Fever since yesterday" /></div>
              {form.reason.trim().length > 2 && <p className={`triage ${triage.priority === "urgent" ? "urgent" : ""}`} role="status">{triage.explanation}</p>}
              <div className="grid-2">
                <div className="field"><label htmlFor="pvisit">Visit type</label>
                  <select id="pvisit" value={form.visitType} onChange={(e) => setForm({ ...form, visitType: e.target.value })}>
                    {VISIT_TYPES.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
                  </select></div>
                <div className="field"><label htmlFor="ppriority">Priority</label>
                  <select id="ppriority" value={form.priority} onChange={(e) => { setPriorityTouched(true); setForm({ ...form, priority: e.target.value }); }}>
                    <option value="normal">Normal</option><option value="urgent">Urgent</option>
                  </select></div>
              </div>
              <button className="btn btn-amber" style={{ width: "100%" }} disabled={busy}>{busy ? <span className="spinner" aria-label="Issuing token" /> : "Issue token"}</button>
            </form>
          ) : (
            <section className="card" style={{ marginBottom: 22 }}>
              <h2 style={{ marginTop: 0 }}>Doctor view</h2>
              {current ? (<>
                <p><span className="token">{current.token}</span></p>
                <h3>{current.name}</h3>
                <p>{current.reason} · {visitLabel(current.visitType)} · arrived {time(current.createdAt)}</p>
                <div className="field"><label htmlFor="visit-notes">Visit notes</label>
                  <textarea id="visit-notes" value={notes[current.id] ?? current.notes ?? ""} onChange={(e) => setNotes({ ...notes, [current.id]: e.target.value })} placeholder="Diagnosis, advice, follow-up…" /></div>
                <button className="btn" disabled={busy} onClick={() => api(`/api/patients/${current.id}`, { method: "PATCH", body: JSON.stringify({ status: "done", notes: notes[current.id] ?? current.notes ?? "" }) }, "Visit completed.")}>Complete visit</button>
              </>) : <div className="empty"><p>No patient in consultation.</p><button className="btn btn-amber" disabled={!waiting.length || busy} onClick={() => api("/api/patients/call-next", { method: "POST" }, "Next patient called.")}>Call next patient <kbd>N</kbd></button></div>}
            </section>
          )}

          <section className="card" style={{ marginBottom: 22 }}>
            <h2 className="card-title" style={{ marginTop: 0 }}><Icon name="moon" /> End-of-day summary</h2>
            {summary ? <p className="summary-text">{summary.text}</p> : <p className="hint">Summary will appear once patients arrive.</p>}
            <button className="btn btn-ghost btn-small" onClick={load}>Refresh summary</button>
          </section>

          <section className="card" style={{ marginBottom: 22 }}>
            <h2 className="card-title" style={{ marginTop: 0 }}><Icon name="bell" /> Notifications {notifications.some((n) => !n.read) && <span className="badge badge-amber">{notifications.filter((n) => !n.read).length} new</span>}</h2>
            {notifications.length === 0 ? <div className="empty empty-small"><Icon name="bell" size={28} /><p><strong>All quiet.</strong><br />Urgent patients, long queues and completed visits will appear here.</p></div> : (<>
              {notifications.slice(0, 6).map((n) => (
                <article key={n.id} style={{ borderBottom: "1px solid var(--border)", padding: "10px 0", opacity: n.read ? 0.65 : 1 }}>
                  <strong>{n.title}</strong> {!n.read && <span className="badge">New</span>}
                  <p style={{ margin: "3px 0" }}>{n.body}</p>
                  <p className="hint">{new Date(n.createdAt).toLocaleString()}</p>
                </article>
              ))}
              {notifications.some((n) => !n.read) && <button className="btn btn-ghost btn-small" style={{ marginTop: 12 }} onClick={() => api("/api/notifications", { method: "PATCH", body: JSON.stringify({}) }, "All notifications marked read.")}>Mark all read</button>}
            </>)}
          </section>

          {me.role === "admin" && analyticsData && (
            <section className="card" style={{ marginBottom: 22 }}>
              <h2 className="card-title" style={{ marginTop: 0 }}><Icon name="chart" /> Analytics (last 7 days)</h2>
              <div className="stats" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 14 }}>
                <div className="stat"><strong>{analyticsData.today}</strong><span>Patients today</span></div>
                <div className="stat"><strong>{analyticsData.week}</strong><span>Patients this week</span></div>
                <div className="stat"><strong>{analyticsData.avgWait} min</strong><span>Average wait</span></div>
                <div className="stat"><strong>{analyticsData.noShowRate}%</strong><span>No-show rate</span></div>
              </div>
              <h3>Peak hours <span className="hint">(patients arriving per hour)</span></h3>
              {analyticsData.peakHours.length ? analyticsData.peakHours.map((h) => (
                <div key={h.hour} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
                  <span style={{ width: 86 }}>{String(h.hour).padStart(2, "0")}:00</span>
                  <span style={{ height: 14, borderRadius: 7, background: "var(--teal)", width: `${Math.max(8, (h.count / analyticsData.peakHours[0].count) * 100)}%` }} aria-hidden="true" />
                  <strong>{h.count} patient{h.count === 1 ? "" : "s"}</strong>
                </div>
              )) : <p className="hint">No arrivals recorded yet.</p>}
              <h3>By visit type</h3>
              {analyticsData.byVisitType.filter((v) => v.count).map((v) => <p key={v.id} style={{ margin: "4px 0" }}>{v.label}: <strong>{v.count}</strong></p>)}
              <h3>Doctors</h3>
              {analyticsData.doctors.length ? analyticsData.doctors.map((d) => <p key={d.id} style={{ margin: "4px 0" }}>{d.name}: <strong>{d.seen} seen</strong> · avg {d.avgMinutes} min</p>) : <p className="hint">Add a doctor in Settings to see per-doctor stats.</p>}
            </section>
          )}

          {me.role === "admin" && (
            <section className="card">
              <h2 style={{ marginTop: 0 }}>Contact inbox {messages.some((m) => !m.read) && <span className="badge badge-amber">{messages.filter((m) => !m.read).length} new</span>}</h2>
              {messages.length === 0 ? <p className="hint">No messages yet. Messages from the contact page land here.</p> : messages.slice(0, 6).map((m) => (
                <article key={m.id} style={{ borderBottom: "1px solid var(--border)", padding: "12px 0" }}>
                  <strong>{m.subject}</strong> {!m.read && <span className="badge">New</span>}
                  <p style={{ margin: "4px 0" }}>{m.message}</p>
                  <p className="hint">{m.name} · {m.email} · {new Date(m.createdAt).toLocaleString()}</p>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-ghost btn-small" onClick={() => api(`/api/messages/${m.id}`, { method: "PATCH", body: JSON.stringify({ read: !m.read }) })}>{m.read ? "Mark unread" : "Mark read"}</button>
                    <button className="btn btn-ghost btn-small" onClick={() => api(`/api/messages/${m.id}`, { method: "DELETE" }, "Message deleted.")}><Icon name="trash" size={16} /> Delete</button>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>

        <section aria-label="Patient queue" aria-live="polite">
          <div className="toolbar">
            <input type="search" aria-label="Search queue" placeholder="Search name, token or reason…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All statuses</option><option value="waiting">Waiting</option>
              <option value="in-consultation">In consultation</option><option value="done">Done</option><option value="no-show">No-show</option>
            </select>
          </div>

          {editing && (
            <form className="card" onSubmit={saveEdit} style={{ marginBottom: 18 }}>
              <h2 style={{ marginTop: 0 }}>Edit {editing.token}</h2>
              <div className="grid-2">
                <div className="field"><label>Patient name</label><input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
                <div className="field"><label>Phone</label><input value={editing.phone || ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></div>
              </div>
              <div className="field"><label>Reason</label><input required value={editing.reason} onChange={(e) => setEditing({ ...editing, reason: e.target.value })} /></div>
              <div className="grid-2">
                <div className="field"><label>Visit type</label><select value={editing.visitType} onChange={(e) => setEditing({ ...editing, visitType: e.target.value })}>{VISIT_TYPES.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select></div>
                <div className="field"><label>Priority</label><select value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: e.target.value })}><option value="normal">Normal</option><option value="urgent">Urgent</option></select></div>
              </div>
              <div style={{ display: "flex", gap: 10 }}><button className="btn" disabled={busy}>Save changes</button><button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button></div>
            </form>
          )}

          {visible.length === 0 ? (
            <div className="empty"><h2>{patients.length ? "No patients match" : "The queue is empty"}</h2><p>{patients.length ? "Try a different search or filter." : canManage ? "Add the first walk-in patient to issue a token." : "When reception adds patients, they will appear here."}</p></div>
          ) : visible.map((p) => (
            <article key={p.id} className={`patient ${p.priority} ${p.status}`}>
              <span className="token">{p.token}</span>
              <div className="patient-main">
                <h3>{p.name} {p.priority === "urgent" && <span className="badge badge-urgent">Urgent</span>}</h3>
                <p style={{ margin: "2px 0" }}>{p.reason}</p>
                <p className="hint">{visitLabel(p.visitType)} · arrived {time(p.createdAt)}
                  {p.status === "waiting" && <> · estimated wait <strong>~{p.waitMinutes} min</strong></>}
                  {p.status === "in-consultation" && <> · in consultation since {time(p.calledAt)}</>}
                  {p.status === "done" && <> · seen {time(p.completedAt)}{p.notes ? ` · ${p.notes}` : ""}</>}
                  {p.phone && <> · {p.phone}</>}</p>
                <div className="patient-actions">
                  {p.status === "waiting" && <button className="btn btn-small" disabled={busy || Boolean(current)} onClick={() => api(`/api/patients/${p.id}`, { method: "PATCH", body: JSON.stringify({ status: "in-consultation" }) }, `${p.token} called in.`)}>Call in</button>}
                  {p.status === "in-consultation" && <button className="btn btn-small" disabled={busy} onClick={() => api(`/api/patients/${p.id}`, { method: "PATCH", body: JSON.stringify({ status: "done", notes: notes[p.id] ?? p.notes ?? "" }) }, "Visit completed.")}>Mark done</button>}
                  {canManage && p.status === "waiting" && <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => api(`/api/patients/${p.id}`, { method: "PATCH", body: JSON.stringify({ status: "no-show" }) }, "Marked as no-show.")}>No-show</button>}
                  {canManage && (p.status === "done" || p.status === "no-show") && <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => api(`/api/patients/${p.id}`, { method: "PATCH", body: JSON.stringify({ status: "waiting" }) }, "Returned to waiting.")}>Back to waiting</button>}
                  {canManage && <button className="btn btn-ghost btn-small" onClick={() => setEditing({ ...p })}>Edit</button>}
                  {canManage && <button className="btn btn-ghost btn-small" disabled={busy} onClick={() => { if (confirm(`Delete ${p.token} (${p.name})?`)) api(`/api/patients/${p.id}`, { method: "DELETE" }, "Patient removed."); }}><Icon name="trash" size={16} /> Delete</button>}
                </div>
              </div>
              <span className={`badge ${p.status === "done" ? "badge-green" : p.status === "in-consultation" ? "badge-amber" : ""}`}>{p.status.replace("-", " ")}</span>
            </article>
          ))}
        </section>
      </div>
      {toast && <div className={`toast ${toast.ok ? "toast-ok" : "toast-err"}`} role="status" aria-live="polite">{toast.text}</div>}
    </div>
  );
}
