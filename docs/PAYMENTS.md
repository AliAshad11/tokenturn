# TokenTurn payments — current state and integration point

## Current state (honest)
- There is **no online checkout and no test-mode/simulated payment** in TokenTurn.
- Subscription plans (Free / Pro / Clinic Plus) and each clinic's current plan are stored in the database (`clinics.plan`).
- To subscribe today, a clinic uses the working contact form; payment is arranged **directly to the owner's bank account**, and an admin then assigns the plan in the app (`POST /api/billing/plan`, admin-only, clearly labelled as manual assignment — it never charges anything).

## Real gateway integration (next phase)
Once Ali provides merchant account access, integrate ONE real gateway, in order of local fit:
1. **Safepay** or **PayFast (Pakistan)** — cards + local wallets, PKR settlement to a Pakistani bank account.
2. **JazzCash / Easypaisa** merchant APIs — mobile-wallet payments common for small clinics in Pakistan.
3. **Stripe** — only if a supported-country entity/account is available.

### Integration design
- `POST /api/billing/checkout` (to be created then) creates a gateway checkout session for the chosen plan; the browser redirects to the gateway's hosted page. Card/wallet details never touch TokenTurn servers.
- `POST /api/billing/webhook` verifies the gateway signature, and only on a verified `payment_succeeded` event sets `clinics.plan`, `planRenewsAt`, and writes a `payments` record (gateway id, amount, currency, status). Unverified or failed events never change a plan.
- Secrets (`*_API_KEY`, webhook secret) live only in environment variables / secure vault — never in code, never committed. Test keys are used only against the gateway's own sandbox during development and are never presented to users as real payments.
- Failed/expired renewals downgrade to Free after a grace period, with notifications to clinic admins.
- Refunds and invoices are handled through the gateway dashboard initially, then surfaced in Settings.

### What Ali needs to provide
- Merchant account (Safepay/PayFast/JazzCash/Easypaisa) with API keys entered via the secure vault, and the bank account for settlement configured inside the gateway — bank details are never stored in this codebase.
