"use client";
import { useState } from "react";
import Link from "next/link";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // {kind, text}
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "Please enter your name.";
    if (!form.email.trim()) e.email = "Please enter your email address.";
    else if (!EMAIL_RE.test(form.email.trim())) e.email = "That email address does not look right.";
    if (!form.subject.trim()) e.subject = "Please add a subject.";
    if (form.message.trim().length < 10) e.message = "Please write a little more (at least 10 characters) so we can help.";
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    const clientErrors = validate();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      setStatus({ kind: "err", text: "Please fix the highlighted fields and try again." });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.errors || {});
        setStatus({ kind: "err", text: data.error || "Your message could not be sent. Please try again." });
      } else {
        setStatus({ kind: "ok", text: data.message || "Thank you — your message was received. We read every message and reply by email." });
        setForm({ name: "", email: "", subject: "", message: "", website: "" });
      }
    } catch {
      setStatus({ kind: "err", text: "Network error. Please check your connection and try again." });
    }
    setBusy(false);
  }

  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={`contact-${name}`}>{label}</label>
      {name === "message" ? (
        <textarea
          id={`contact-${name}`} value={form[name]} onChange={(e) => set(name, e.target.value)}
          aria-invalid={errors[name] ? "true" : undefined}
          aria-describedby={errors[name] ? `contact-${name}-error` : undefined} {...props}
        />
      ) : (
        <input
          id={`contact-${name}`} value={form[name]} onChange={(e) => set(name, e.target.value)}
          aria-invalid={errors[name] ? "true" : undefined}
          aria-describedby={errors[name] ? `contact-${name}-error` : undefined} {...props}
        />
      )}
      {errors[name] && <p className="field-error" id={`contact-${name}-error`} role="alert">{errors[name]}</p>}
    </div>
  );

  return (
    <form className="card" style={{ maxWidth: 680, marginTop: 28 }} onSubmit={submit} noValidate>
      <div className="grid-2">
        {field("name", "Your name", { autoComplete: "name", placeholder: "Dr. Fatima Khan" })}
        {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "you@yourclinic.com" })}
      </div>
      {field("subject", "Subject", { placeholder: "e.g. Help setting up our waiting-room screen" })}
      {field("message", "Message", { placeholder: "Tell us about your clinic and what you need help with." })}
      {/* Honeypot: hidden from people, catches bots. Leave empty. */}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Website (leave this empty)</label>
        <input
          id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off"
          value={form.website} onChange={(e) => set("website", e.target.value)}
        />
      </div>
      <button className="btn btn-amber" type="submit" disabled={busy}>
        {busy ? <><span className="spinner" aria-hidden="true" /> Sending…</> : "Send message"}
      </button>
      {status && (
        <p className={`alert ${status.kind === "ok" ? "alert-ok" : "alert-err"}`} style={{ marginTop: 18, marginBottom: 0 }}
           role={status.kind === "ok" ? "status" : "alert"}>
          {status.text}
        </p>
      )}
      <p className="hint" style={{ marginTop: 14 }}>
        For billing questions, see <Link href="/pricing">pricing</Link> and the{" "}
        <Link href="/refund-policy">refund policy</Link> first — your answer may already be there.
      </p>
    </form>
  );
}
