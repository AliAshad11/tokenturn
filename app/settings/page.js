"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

export default function Settings() {
  const [me, setMe] = useState(undefined);
  const [clinic, setClinic] = useState(null);
  const [users, setUsers] = useState([]);
  const [profile, setProfile] = useState({ name: "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [clinicForm, setClinicForm] = useState({ name: "", tokenPrefix: "A", avgMinutes: 10 });
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "receptionist" });
  const [toast, setToast] = useState(null);
  const showToast = (text, ok = true) => { setToast({ text, ok }); setTimeout(() => setToast(null), 4200); };

  const load = useCallback(async () => {
    const res = await fetch("/api/settings");
    if (!res.ok) { setMe(null); return; }
    const data = await res.json();
    setMe(data.user); setClinic(data.clinic);
    setProfile({ name: data.user.name });
    if (data.clinic) setClinicForm({ name: data.clinic.name, tokenPrefix: data.clinic.tokenPrefix, avgMinutes: data.clinic.avgMinutes });
    if (data.user.role === "admin") {
      const uRes = await fetch("/api/users"); const uData = await uRes.json();
      setUsers(uData.users || []);
    }
  }, []);
  useEffect(() => { load().catch(() => setMe(null)); }, [load]);

  async function api(url, options, success) {
    try {
      const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { showToast(data.error || "Something went wrong.", false); return null; }
      if (success) showToast(success);
      await load();
      return data;
    } catch { showToast("Network error. Please try again.", false); return null; }
  }

  if (me === undefined) return <div className="wrap section"><div className="skeleton" style={{ height: 240 }} /><p className="hint">Loading settings…</p></div>;
  if (!me) return (<div className="wrap section"><div className="empty"><h1>Please log in</h1><p>Settings are available after login.</p><p><Link className="btn btn-amber" href="/login">Log in</Link></p></div></div>);

  return (
    <div className="wrap section">
      <p className="eyebrow">Settings · {me.role}</p>
      <h1>Your clinic, your way.</h1>
      <div className="grid-2" style={{ alignItems: "start", marginTop: 26 }}>
        <div>
          <form className="card" style={{ marginBottom: 22 }} onSubmit={(e) => { e.preventDefault(); api("/api/settings", { method: "PUT", body: JSON.stringify({ action: "profile", ...profile }) }, "Profile saved."); }}>
            <h2 style={{ marginTop: 0 }}>Profile</h2>
            <div className="field"><label htmlFor="profile-name">Your name</label><input id="profile-name" value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} required /></div>
            <p className="hint">{me.email} · role: {me.role}</p>
            <button className="btn">Save profile</button>
          </form>
          <form className="card" onSubmit={(e) => { e.preventDefault(); api("/api/settings", { method: "PUT", body: JSON.stringify({ action: "password", ...passwords }) }, "Password changed.").then((d) => { if (d) setPasswords({ currentPassword: "", newPassword: "" }); }); }}>
            <h2 style={{ marginTop: 0 }}>Change password</h2>
            <div className="field"><label htmlFor="current-password">Current password</label><input id="current-password" type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required autoComplete="current-password" /></div>
            <div className="field"><label htmlFor="new-password">New password</label><input id="new-password" type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required minLength={8} autoComplete="new-password" /><p className="hint">At least 8 characters.</p></div>
            <button className="btn">Change password</button>
          </form>
        </div>
        <div>
          {me.role === "admin" ? (<>
            <form className="card" style={{ marginBottom: 22 }} onSubmit={(e) => { e.preventDefault(); api("/api/settings", { method: "PUT", body: JSON.stringify({ action: "clinic", ...clinicForm }) }, "Clinic settings saved."); }}>
              <h2 style={{ marginTop: 0 }}>Clinic settings</h2>
              <div className="field"><label htmlFor="clinic-name">Clinic name</label><input id="clinic-name" value={clinicForm.name} onChange={(e) => setClinicForm({ ...clinicForm, name: e.target.value })} required /></div>
              <div className="grid-2">
                <div className="field"><label htmlFor="token-prefix">Token prefix</label><input id="token-prefix" maxLength={3} value={clinicForm.tokenPrefix} onChange={(e) => setClinicForm({ ...clinicForm, tokenPrefix: e.target.value.toUpperCase() })} /><p className="hint">Tokens look like {clinicForm.tokenPrefix || "A"}-014.</p></div>
                <div className="field"><label htmlFor="avg-minutes">Average consultation (minutes)</label><input id="avg-minutes" type="number" min={2} max={60} value={clinicForm.avgMinutes} onChange={(e) => setClinicForm({ ...clinicForm, avgMinutes: e.target.value })} required /></div>
              </div>
              <p className="hint">Waiting-room display link: <Link href={`/display?clinic=${clinic?.id}`}>/display?clinic={clinic?.id}</Link></p>
              <button className="btn btn-amber">Save clinic settings</button>
            </form>

            <section className="card" style={{ marginBottom: 22 }}>
              <h2 style={{ marginTop: 0 }}>Team members</h2>
              {users.length === 0 ? <p className="hint">No team members yet.</p> : (
                <div className="table-wrap"><table className="table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
                  <tbody>{users.map((u) => (
                    <tr key={u.id}><td><strong>{u.name}</strong>{u.id === me.id ? " (you)" : ""}</td><td>{u.email}</td>
                      <td><select aria-label={`Role for ${u.name}`} value={u.role} disabled={u.id === me.id} onChange={(e) => api(`/api/users/${u.id}`, { method: "PATCH", body: JSON.stringify({ role: e.target.value }) }, "Role updated.")}>
                        <option value="admin">Admin</option><option value="receptionist">Receptionist</option><option value="doctor">Doctor</option></select></td>
                      <td>{u.id !== me.id && <button className="btn btn-ghost btn-small" onClick={() => { if (confirm(`Delete ${u.name}?`)) api(`/api/users/${u.id}`, { method: "DELETE" }, "User deleted."); }}>Delete</button>}</td></tr>
                  ))}</tbody></table></div>
              )}
            </section>

            <form className="card" onSubmit={(e) => { e.preventDefault(); api("/api/users", { method: "POST", body: JSON.stringify(newUser) }, "Team member added.").then((d) => { if (d) setNewUser({ name: "", email: "", password: "", role: "receptionist" }); }); }}>
              <h2 style={{ marginTop: 0 }}>Add team member</h2>
              <div className="grid-2">
                <div className="field"><label htmlFor="nu-name">Name</label><input id="nu-name" required value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} /></div>
                <div className="field"><label htmlFor="nu-email">Email</label><input id="nu-email" type="email" required value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} /></div>
              </div>
              <div className="grid-2">
                <div className="field"><label htmlFor="nu-password">Temporary password</label><input id="nu-password" type="text" required minLength={8} value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} /><p className="hint">Share it privately; they can change it here.</p></div>
                <div className="field"><label htmlFor="nu-role">Role</label><select id="nu-role" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}><option value="receptionist">Receptionist</option><option value="doctor">Doctor</option><option value="admin">Admin</option></select></div>
              </div>
              <button className="btn">Add member</button>
            </form>
          </>) : (
            <section className="card"><h2 style={{ marginTop: 0 }}>Clinic settings</h2><p className="hint">Only admins can change clinic settings and manage the team. Your clinic: <strong>{clinic?.name}</strong>.</p><p><Link className="btn btn-ghost" href="/dashboard">Back to queue</Link></p></section>
          )}
        </div>
      </div>
      {toast && <div className={`toast ${toast.ok ? "toast-ok" : "toast-err"}`} role="status" aria-live="polite">{toast.text}</div>}
    </div>
  );
}
