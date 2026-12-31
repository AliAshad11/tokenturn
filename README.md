# TokenTurn 🎟️

**A calm, smart patient queue for small clinics.**

TokenTurn turns a crowded reception desk into a fair, visible queue: token numbers for walk-in patients, a live waiting-room display, smart wait-time predictions, triage suggestions, doctor visit notes and an end-of-day summary — free and open source.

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
- **Full site** — home, features, about, contact, login, sign up, dashboard, settings, pricing, blog/guides, privacy, designed 404, SEO metadata, sitemap, robots, structured data.
- **Admin analytics** — patients today/week, average wait, peak hours chart, no-show rate, per-doctor stats.
- **Notification centre** — urgent patient, long queue and visit-completed alerts with mark-read.
- **Subscription plans & direct payments** — Free/Pro (Rs 2,500/mo)/Clinic Plus (Rs 5,000/mo). Customers pay the owner directly by bank transfer or JazzCash, submit the transaction ID on the Pricing page, and the platform admin verifies and approves to activate the plan. Account details come from env vars only — see [docs/PAYMENTS.md](docs/PAYMENTS.md) and `.env.example`. No test mode, no simulated checkout.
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
| POST | `/api/messages` | Public | Contact form |
| GET/PATCH/DELETE | `/api/messages[/:id]` | Admin | Contact inbox |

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

## Deploy (Vercel, free)
1. Import the repository into Vercel.
2. Create a **Blob store** (Storage → Blob) and connect it — this sets `BLOB_READ_WRITE_TOKEN` for production persistence.
3. Set environment variable `SESSION_SECRET` to a long random value (required in production; a dev fallback exists for local use only).
4. Deploy. The waiting-room display for the demo clinic is at `/display`; each clinic's display is `/display?clinic=<clinicId>` (shown in Settings).

## Architecture
Browser (marketing, dashboard, polling display) → Next.js API routes (auth, roles, validation, smart logic) → repository layer (`lib/db.js`) → local JSON file in development or Vercel Blob JSON document in production. See [docs/architecture.svg](docs/architecture.svg), [docs/API.md](docs/API.md), [docs/DATABASE.md](docs/DATABASE.md) and the phased [docs/ROADMAP.md](docs/ROADMAP.md) — TokenTurn grows from this core release toward a full clinic SaaS over the coming weeks.

## Contributing
Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Good first issues are labelled in the tracker.

## License
MIT — see [LICENSE](LICENSE). Built by [Ali Ashhad](https://github.com/AliAshad11).
