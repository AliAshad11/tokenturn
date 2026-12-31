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
- `POST /api/billing/plan` (admin) `{plan}` — manual plan assignment after offline payment; no online checkout yet (docs/PAYMENTS.md)

## Contact
- `POST /api/messages` (public) · `GET /api/messages` (admin) · `PATCH/DELETE /api/messages/:id` (admin)
