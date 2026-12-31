"use client";
import { useState } from "react";
import Link from "next/link";
import { LogoMark } from "./Logo";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Please enter the email address you signed up with.");
      return;
    }
    setError("");
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), website }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus({
          kind: "ok",
          text: data.message || "If an account exists for that email, we have sent a password reset link. Please check your inbox (and spam folder).",
        });
      } else {
        setStatus({ kind: "err", text: data.error || "Something went wrong. Please try again in a moment." });
      }
    } catch {
      setStatus({ kind: "err", text: "Network error. Please check your connection and try again." });
    }
    setBusy(false);
  }

  return (
    <div className="auth-shell">
      <LogoMark size={56} className="auth-logo" idSuffix="forgot" />
      <p className="eyebrow">Forgot password</p>
      <h1>Reset your password</h1>
      <p className="lead" style={{ fontSize: "1.05rem" }}>
        Enter the email address you signed up with and we will send you a link to choose a new password.
      </p>
      <form className="card" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="forgot-email">Email</label>
          <input
            id="forgot-email" type="email" autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={error ? "forgot-email-error" : undefined}
          />
          {error && <p className="field-error" id="forgot-email-error" role="alert">{error}</p>}
        </div>
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="forgot-website">Website (leave this empty)</label>
          <input id="forgot-website" name="website" type="text" tabIndex={-1} autoComplete="off"
                 value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
        <button className="btn btn-amber" type="submit" style={{ width: "100%" }} disabled={busy}>
          {busy ? <><span className="spinner" aria-hidden="true" /> Sending…</> : "Send reset link"}
        </button>
        {status && (
          <p className={`alert ${status.kind === "ok" ? "alert-ok" : "alert-err"}`} style={{ marginTop: 18, marginBottom: 0 }}
             role={status.kind === "ok" ? "status" : "alert"}>
            {status.text}
          </p>
        )}
        <p className="hint" style={{ marginTop: 16 }}>
          Remembered it? <Link href="/login">Log in</Link> · New to TokenTurn?{" "}
          <Link href="/signup">Create your clinic</Link>
        </p>
      </form>
    </div>
  );
}
