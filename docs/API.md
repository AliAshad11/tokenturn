# TokenTurn API

Base: same origin. JSON in/out. Errors: `{ "error": "message", "errors": { field: "message" } }` with proper status codes (401 unauthenticated, 403 wrong role, 404 missing, 409 conflict, 422 validation, 429 rate-limited login).

Auth uses an HttpOnly signed session cookie (`tt_session`) set by signup/login.

## Auth
- `POST /api/auth/signup` `{clinicName,name,email,password}` → 201 `{user}` (creates clinic + admin)
- `POST /api/auth/login` `{email,password}` → `{user}` · rate-limited after 10 failures / 15 min
- `POST /api/auth/logout` → `{ok}`
- `GET /api/auth/me` → `{user, clinic}` (nulls when logged out)

## Queue
- `GET /api/patients` (staff) → `{patients[], clinic}` ordered queue with `waitMinutes` predictions
- `POST /api/patients` (admin/receptionist) `{name,phone?,reason,visitType,priority?}` → 201 `{patient}`; priority auto-suggested when omitted; urgent/long-queue notifications created
- `PATCH /api/patients/:id` (staff, role-checked) — edit fields, `status`, `notes`
- `DELETE /api/patients/:id` (admin/receptionist)
- `POST /api/patients/call-next` (staff) → next waiting patient becomes in-consultation; 409 if one already is
- `GET /api/display?clinic=ID` (public) → `{clinic, nowServing, nextUp[], waitingCount}` token + initial only
- `GET /api/summary` (staff) → end-of-day summary object + text
- `GET /api/analytics` (admin) → today/week counts, avg wait, no-show rate, peak hours, visit types, per-doctor stats

## Clinic & team
- `GET /api/settings` · `PUT /api/settings` `{action:"profile"|"password"|"clinic", ...}`
- `GET/POST /api/users` (admin) · `PATCH/DELETE /api/users/:id` (admin, self-protection safeguards)
- `GET /api/notifications` · `PATCH /api/notifications` `{id?}` mark read (all when no id)

## Billing (Paddle)
- `POST /api/billing/checkout` (clinic admin) `{plan:"pro"|"clinic-plus"}` → `{configured:true,url}` Paddle hosted checkout · 503 `{configured:false}` when Paddle env unset
- `GET /api/billing/status` (staff) → `{configured, plan, subscriptionStatus, cancelAtPeriodEnd, hasPaddleSubscription, hasPaddleCustomer, isPlatformAdmin, plans}`
- `POST /api/billing/portal` (clinic admin) → `{url}` Paddle customer portal · 503 when unavailable
- `POST /api/billing/plan` (platform admin only) `{plan, clinicId?}` — manual plan assignment
- `POST /api/webhooks/paddle` — Paddle-signed events only (401 bad signature); subscription/transaction/adjustment handling, idempotent

## Platform admin
- `GET /api/admin/overview` (platform admin `PLATFORM_ADMIN_EMAIL`) → clinics, users, payment events, messages, email log, totals
- `PATCH /api/admin/clinics/:id` (platform admin) `{plan?, disabled?}`

## Contact
- `POST /api/messages` (public, honeypot `website` + rate limit; owner + acknowledgement emails) · `GET /api/messages` (admin) · `PATCH/DELETE /api/messages/:id` (admin)
