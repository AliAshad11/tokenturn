"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LogoMark } from "./Logo";

export default function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const clientErrors = {};
    if (password.length < 8) clientErrors.password = "Password must be at least 8 characters.";
    if (confirm !== password) clientErrors.confirm = "Passwords do not match.";
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDone(true);
        setStatus({ kind: "ok", text: data.message || "Your password has been reset. You can now log in with your new password." });
      } else {
        setErrors(data.errors || {});
        setStatus({
          kind: "err",
          text: data.error || "This reset link is invalid or has expired. Please request a new one.",
        });
      }
    } catch {
      setStatus({ kind: "err", text: "Network error. Please check your connection and try again." });
    }
    setBusy(false);
  }

  return (
    <div className="auth-shell">
      <LogoMark size={56} className="auth-logo" idSuffix="reset" />
      <p className="eyebrow">Reset password</p>
      <h1>Choose a new password</h1>
      {!token ? (
        <div className="card">
          <p className="alert alert-err" role="alert">
            This page needs a reset link. The link in your email contains a one-time token — please open
            that link, or request a new one.
          </p>
          <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn btn-amber" href="/forgot-password">Request a reset link</Link>
            <Link className="btn btn-ghost" href="/login">Back to log in</Link>
          </p>
        </div>
      ) : done ? (
        <div className="card">
          <p className="alert alert-ok" role="status">{status?.text}</p>
          <p><Link className="btn btn-amber" href="/login">Log in with your new password</Link></p>
        </div>
      ) : (
        <form className="card" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="reset-password">New password</label>
            <input
              id="reset-password" type="password" autoComplete="new-password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={errors.password ? "true" : undefined}
              aria-describedby={errors.password ? "reset-password-error" : "reset-password-hint"}
            />
            <p className="hint" id="reset-password-hint">At least 8 characters.</p>
            {errors.password && <p className="field-error" id="reset-password-error" role="alert">{errors.password}</p>}
          </div>
          <div className="field">
            <label htmlFor="reset-confirm">Confirm new password</label>
            <input
              id="reset-confirm" type="password" autoComplete="new-password" value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              aria-invalid={errors.confirm ? "true" : undefined}
              aria-describedby={errors.confirm ? "reset-confirm-error" : undefined}
            />
            {errors.confirm && <p className="field-error" id="reset-confirm-error" role="alert">{errors.confirm}</p>}
          </div>
          {errors.token && <p className="field-error" role="alert">{errors.token}</p>}
          <button className="btn btn-amber" type="submit" style={{ width: "100%" }} disabled={busy}>
            {busy ? <><span className="spinner" aria-hidden="true" /> Resetting…</> : "Set new password"}
          </button>
          {status && (
            <p className="alert alert-err" style={{ marginTop: 18, marginBottom: 0 }} role="alert">
              {status.text}{" "}
              <Link href="/forgot-password">Request a new reset link</Link>
            </p>
          )}
          <p className="hint" style={{ marginTop: 16 }}>
            Remembered your password? <Link href="/login">Log in</Link>
          </p>
        </form>
      )}
    </div>
  );
}
