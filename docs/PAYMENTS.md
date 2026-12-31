# TokenTurn payments — Paddle Billing

TokenTurn subscriptions are sold through **Paddle Billing**. Paddle is the
merchant of record: it hosts the checkout, collects card/payment details on
its own secure pages, handles taxes, renews subscriptions automatically with
the customer's consent, and pays the seller out to their merchant account.
**TokenTurn never collects or stores card or bank details.**

## Why Paddle

- Merchant of record — no local payment-gateway merchant account, PCI scope
  or tax handling for the seller.
- Hosted checkout + customer portal (update card, cancel) provided by Paddle.
- Automatic renewals, failed-payment retries (dunning), refunds and
  cancellation flows built in.
- Webhooks with signed payloads so access is only unlocked after verified
  payment events.
- Sellers in Pakistan can onboard with Paddle (subject to Paddle's identity
  verification and payout requirements — confirm current eligibility and
  payout method during signup).
- Full sandbox for testing before any real money moves.

**Local alternative:** Safepay (Pakistan) offers PKR card/bank checkout with
settlement to a Pakistani bank account, but requires a Pakistani merchant
account/KYC and the seller handles more compliance. It remains a possible
future addition for PKR pricing; Paddle is the primary provider.

## How it works in TokenTurn

1. Clinic admin clicks Subscribe on `/pricing`.
2. `POST /api/billing/checkout` creates a Paddle transaction server-side
   (price ID per plan, `custom_data: { clinicId, plan }`) and returns the
   hosted checkout URL; the browser redirects to Paddle.
3. Customer pays on Paddle. Subscriptions renew automatically until
   cancelled (stated on the pricing page).
4. Paddle sends webhooks to `POST /api/webhooks/paddle`. The signature
   (`ts` + `h1`, HMAC-SHA256 of `ts:rawBody`) is verified before anything is
   trusted. Events handled: `subscription.created/activated/updated/canceled`,
   `transaction.completed`, `transaction.payment_failed`,
   `adjustment.created/updated` (refunds). Plan/status are updated,
   payment events stored, duplicate events ignored, and emails sent
   (receipt to customer, notification to owner, failed-payment and
   cancellation notices).
5. "Manage subscription" opens the Paddle customer portal
   (`POST /api/billing/portal`) for card updates and cancellation.
6. If Paddle env vars are not configured, pricing honestly shows
   "Checkout is being set up — contact us" and no fake checkout exists.

Plans: Free $0 · Pro $9/month · Clinic Plus $19/month (USD, via Paddle).
Refund policy: see `/refund-policy` (14-day goodwill refund on a first
subscription, processed through Paddle).

## Sandbox setup (test first)

1. Create a Paddle **sandbox** account at https://sandbox-vendors.paddle.com
   (separate from a live account).
2. In the sandbox dashboard create a product "TokenTurn" with two recurring
   monthly prices: Pro $9 and Clinic Plus $19. Copy the price IDs
   (`pri_...`).
3. Developer tools → Authentication: create an API key (`pdl_sdbx_...`) and
   a client-side token (`test_...`).
4. Developer tools → Notifications: add a webhook destination
   `https://tokenturn.vercel.app/api/webhooks/paddle` subscribed to
   subscription, transaction and adjustment events. Copy the webhook secret
   (`pdl_ntfset_...`).
5. Set env vars (Vercel project settings, never in code):

   | Variable | Value |
   |---|---|
   | `PADDLE_ENV` | `sandbox` |
   | `PADDLE_API_KEY` | sandbox API key |
   | `PADDLE_WEBHOOK_SECRET` | webhook destination secret |
   | `PADDLE_PRICE_PRO` | Pro price ID |
   | `PADDLE_PRICE_CLINIC_PLUS` | Clinic Plus price ID |
   | `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | client-side token |

6. Redeploy, sign up as a clinic admin, subscribe with a Paddle sandbox test
   card (e.g. 4242 4242 4242 4242, any future expiry/CVC), and verify: plan
   activates after the webhook, receipt + owner emails arrive, portal opens,
   cancellation and a refund update the plan correctly.

## Going live

1. Create/verify the live Paddle account (business + identity verification,
   payout bank details in Paddle — never in this codebase).
2. Recreate the product/prices in the live dashboard; add the same webhook
   destination; create live API key/client token.
3. Replace env vars with live values and set `PADDLE_ENV=production`.
4. Redeploy and run one real low-value purchase + refund to confirm the full
   flow, then check payout settings in Paddle.

## Email

Transactional email uses Resend (`RESEND_API_KEY`, `EMAIL_FROM`,
`OWNER_EMAIL`). Without a key, emails are logged in the admin panel as
`skipped` and flows never crash or claim an email was sent. Verify a sending
domain in Resend before using a custom `EMAIL_FROM` in production.
