# TokenTurn roadmap — from core queue to clinic SaaS

TokenTurn is being built in phases over 2–4 weeks with daily progress. This file separates what is done from what is planned; nothing in later phases is presented as finished.

## Phase 1 — Core queue platform ✅ (this release)
- Auth (signup/login/logout), roles (admin/receptionist/doctor), server-side protection
- Patient queue CRUD, tokens, call-next, no-show, search/filter
- Smart wait prediction, triage suggestions, end-of-day summary (transparent local logic)
- Waiting-room display (polling), dashboard auto-refresh (polling)
- Pages: home, features, dashboard, about, contact, signup, login, settings, pricing, blog/guides, privacy, 404
- Admin analytics, notification centre, contact inbox
- Subscription plans (PKR) + manual direct payments: bank transfer/JazzCash to the owner, transaction-ID proof submission, platform-admin approval activates the plan (docs/PAYMENTS.md)
- SEO, CI workflow, architecture/API/database docs, security headers + login rate limiting
- Persistence: local JSON (dev) / Vercel Blob JSON (production, free tier)

## Phase 2 — Real database & real-time
- Migrate repository layer to MongoDB Atlas (free tier) or MySQL, per docs/DATABASE.md
- Server-Sent Events for display/dashboard (replace polling)
- Appointment scheduling alongside walk-ins, doctor calendars
- SMS/WhatsApp token notifications (provider decision + cost approval needed)

## Phase 3 — Payments & multi-branch
- Optional payment gateway integration (Safepay/PayFast/JazzCash/Easypaisa merchant, or Stripe if eligible) with webhook-verified plan activation if a merchant account is added later — manual direct payments already work; invoices, plan limits enforcement, renewal reminders
- Multiple branches per clinic, branch switcher, consolidated analytics
- Custom display branding, Urdu/RTL localisation

## Phase 4 — Intelligence & scale
- Smarter wait models per doctor/daypart, no-show risk flags
- Patient self check-in via QR, prescription/visit-history records
- Audit log, data export, backup/restore, uptime monitoring
- Public API keys + webhooks for integrations
