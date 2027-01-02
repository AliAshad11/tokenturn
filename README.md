# TokenTurn

**TokenTurn gives small clinics a simple token queue: reception adds walk-in patients, each gets a token number, the doctor calls them in order, and the waiting-room screen shows whose turn it is — so nobody has to shout names or guess how long the wait is.**

Built for small GP, dental, physio and specialist clinics that take walk-in patients. Example: Fatima arrives at 9:05 and gets token A-014; the waiting-room screen shows A-011 being served with an estimated 18-minute wait; she is called in at 9:23.

![TokenTurn preview](docs/preview.svg)
*Preview artwork of the waiting-room display.*

![TokenTurn architecture](docs/architecture.svg)

**Live demo:** https://tokenturn.vercel.app *(link confirmed at deployment)*
**Repository:** https://github.com/AliAshad11/tokenturn

## Try the demo clinic
Seeded automatically on first run (clearly labelled demo data):

| Role | Email | Password |
|---|---|---|
| Admin | admin@tokenturn.demo | Demo1234! |
| Receptionist | reception@tokenturn.demo | Demo1234! |
| Doctor | doctor@tokenturn.demo | Demo1234! |

Or sign up to create your own clinic — you become its admin.

## Features
- **Queue management** — add walk-ins, issue tokens (A-014), call next, mark done/no-show, edit/delete, search & filter.
- **Smart wait prediction** — estimates each patient's wait from your clinic's real consultation durations by visit type.
- **Smart triage suggestions** — red-flag keywords (chest pain, breathing trouble, bleeding…) suggest urgent priority with a plain-language explanation. Staff always override.
- **Waiting-room display** (`/display`) — big now-serving token + next up, auto-refreshing, privacy-safe (token + first initial only).
- **Doctor view** — current patient, visit notes, complete visits.
- **End-of-day summary** — patients seen, average wait, peak hour, no-shows as readable text.
- **Roles & auth** — admin / receptionist / doctor, scrypt-hashed passwords, signed session cookies, server-side role checks.
- **Settings** — clinic name, token prefix, average consultation minutes, team management, profile & password change.
- **Contact inbox** — public contact form stored via API; admins read/reply-manage in the dashboard.
- **Full site** — home, how-it-works, features, pricing, FAQ, about, contact, login, sign up, forgot/reset password, dashboard, settings, admin, blog/guides, privacy, terms, refund policy, designed 404, SEO metadata, sitemap, robots, structured data.
- **Admin analytics** — patients today/week, average wait, peak hours chart, no-show rate, per-doctor stats.
- **Notification centre** — urgent patient, long queue and visit-completed alerts with mark-read.
- **Subscriptions via Paddle** — Free / Pro ($9/mo) / Clinic Plus ($19/mo). Paddle is the merchant of record: hosted checkout, automatic renewals with customer consent, customer portal for card updates/cancellation, webhook-verified activation, refunds through Paddle. TokenTurn never collects or stores card or bank details. Sandbox-first setup in [docs/PAYMENTS.md](docs/PAYMENTS.md).
- **Password reset & platform admin** — hashed, expiring reset tokens with no account enumeration; owner admin panel for clinics, users, subscriptions, payment events, messages and email log.
- **Transactional email (Resend)** — payment receipt + owner notification, contact-form owner/acknowledgement, welcome, password reset, failed payment and cancellation emails. Without a Resend key, emails are logged as skipped — never faked.
- **Security** — login rate limiting, security headers, input sanitisation, HttpOnly signed sessions.
- **Accessible & responsive** — mobile/tablet/desktop, focus states, aria-live updates, reduced-motion support, loading skeletons and empty states.

> Smart features use transparent local logic (no external AI service, no API keys) and always explain themselves.

## Tech stack
- **Frontend:** Next.js (App Router), React, plain CSS design system
- **Backend:** Next.js API routes (Node.js) with validation and role checks
- **Database:** repository layer — local JSON file in development, Vercel Blob JSON document in production (free tier). Schema maps 1:1 to MongoDB/MySQL; see [docs/DATABASE.md](docs/DATABASE.md). MongoDB/MySQL are not connected in this deployment.
- **Auth:** scrypt password hashing + HMAC-signed session cookie
- **Tests:** Node's built-in test runner

## API overview
| Method | Route | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Create clinic + admin |
| POST | `/api/auth/login` · `/logout` | Public / user | Session |
| GET | `/api/auth/me` | User | Current user + clinic |
| GET/POST | `/api/patients` | Staff / admin+receptionist | List queue (with wait estimates) / add patient |
| PATCH/DELETE | `/api/patients/:id` | Staff (role-checked) | Update status, notes, details / delete |
| POST | `/api/patients/call-next` | Staff | Call next waiting patient |
| GET | `/api/display?clinic=ID` | Public | Privacy-safe waiting-room data |
| GET | `/api/summary` | Staff | End-of-day summary |
| GET/PUT | `/api/settings` | User / admin for clinic | Profile, password, clinic settings |
| GET/POST | `/api/users` | Admin | List / add team members |
| PATCH/DELETE | `/api/users/:id` | Admin | Change role / delete user |
| POST | `/api/messages` | Public | Contact form (honeypot + rate limit + emails) |
| GET/PATCH/DELETE | `/api/messages[/:id]` | Admin | Contact inbox |
| POST | `/api/auth/forgot` · `/api/auth/reset` | Public | Password reset |
| POST | `/api/billing/checkout` · `/api/billing/portal` | Clinic admin | Paddle hosted checkout / customer portal |
| GET | `/api/billing/status` | Staff | Plan + subscription status |
| POST | `/api/webhooks/paddle` | Paddle (signed) | Subscription/payment events |
| GET | `/api/admin/overview` | Platform admin | Clinics, users, payments, messages, email log |

## Run locally
```bash
npm install
npm run dev
# open http://localhost:3000
```
The demo clinic seeds itself into `data/db.json` (gitignored) on first run.

```bash
npm test        # unit tests
npm run build   # production build
npm start       # production server
```

## Environment variables
Copy `.env.example` to `.env.local` locally; set the same names in Vercel for production. Never commit real values.

| Variable | Purpose |
|---|---|
| `SESSION_SECRET` | Session signing (long random string, required in production) |
| `NEXT_PUBLIC_SITE_URL` | Public URL for email/checkout links |
| `PLATFORM_ADMIN_EMAIL` / `OWNER_EMAIL` | Platform admin panel access / owner notifications |
| `PADDLE_ENV` | `sandbox` first, `production` when live |
| `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET` | Paddle API + webhook signature secret |
| `PADDLE_PRICE_PRO`, `PADDLE_PRICE_CLINIC_PLUS` | Paddle price IDs |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | Paddle client-side token |
| `RESEND_API_KEY`, `EMAIL_FROM` | Transactional email (unset = logged as skipped) |
| `BLOB_READ_WRITE_TOKEN` | Production persistence (set by connecting a Vercel Blob store) |

## Test payments & email (sandbox)
1. Follow the Paddle sandbox steps in [docs/PAYMENTS.md](docs/PAYMENTS.md): sandbox account, product + $9/$19 prices, webhook destination `https://tokenturn.vercel.app/api/webhooks/paddle`, env vars, redeploy.
2. Sign up as a clinic admin and subscribe with a Paddle test card (4242 4242 4242 4242). Verify the plan activates only after the webhook, then test portal cancellation and a refund.
3. Email: create a Resend account, verify a sending domain, set `RESEND_API_KEY` + `EMAIL_FROM`, then submit the contact form and a sandbox payment and confirm both customer and owner emails arrive. Check the admin panel email log for `sent`/`skipped` status.
4. Google Search Console: add the property `https://tokenturn.vercel.app`, verify ownership (DNS or HTML tag), submit `https://tokenturn.vercel.app/sitemap.xml`.

## Deploy (Vercel, free)
1. Import the repository into Vercel.
2. Create a **private Blob store** (Storage → Blob) and connect it — this sets `BLOB_READ_WRITE_TOKEN`.
3. Set the environment variables above.
4. Deploy. The waiting-room display for the demo clinic is at `/display`; each clinic's display is `/display?clinic=<clinicId>` (shown in Settings).

## Architecture
Browser (marketing, dashboard, polling display) → Next.js API routes (auth, roles, validation, smart logic) → repository layer (`lib/db.js`) → local JSON file in development or Vercel Blob JSON document in production. See [docs/architecture.svg](docs/architecture.svg), [docs/API.md](docs/API.md), [docs/DATABASE.md](docs/DATABASE.md) and the phased [docs/ROADMAP.md](docs/ROADMAP.md) — TokenTurn grows from this core release toward a full clinic SaaS over the coming weeks.

## Contributing
Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Good first issues are labelled in the tracker.

## License
MIT — see [LICENSE](LICENSE). Built by [Ali Ashhad](https://github.com/AliAshad11).

## ⭐ Star & contribute

If this project helped you, please **star the repo** — it helps other people discover it. Want to improve it? Pick a [`good first issue`](https://github.com/AliAshad11/tokenturn/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22), read [CONTRIBUTING.md](CONTRIBUTING.md), and open a pull request. Every genuine contribution is reviewed and credited.
