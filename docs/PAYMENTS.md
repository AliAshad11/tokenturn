# TokenTurn payments — manual direct-to-bank flow

## How subscriptions are paid today (real money, no test mode)
There is **no card checkout, no gateway and no simulated/test payment** in
TokenTurn. Customers pay the owner **directly** and the owner verifies before
activating:

1. A clinic admin logs in and opens **Pricing**. The page shows the owner's
   bank account and JazzCash number (with copy buttons) and the exact plan
   amount in PKR (plan prices live in `lib/plans.js`).
2. The customer sends the amount by **bank transfer or JazzCash** to the
   owner's account — the money goes straight to the owner, TokenTurn never
   touches it.
3. The customer submits payment proof on the Pricing page: plan, method,
   **transaction ID** from the receipt, sender name/phone, optional note
   (`POST /api/billing/payment-request`, clinic admin only). The amount is
   taken from the plan price server-side. A transaction ID that is already
   pending/approved is rejected (`409`), so one receipt cannot activate two
   subscriptions.
4. The **platform admin** (the user whose email matches `PLATFORM_ADMIN_EMAIL`)
   sees a review queue on the Pricing page with every clinic's requests.
5. The owner checks the bank/JazzCash account: if the amount arrived with
   that transaction ID, **Approve** — the clinic's plan activates immediately
   and the clinic gets a dashboard notification. If it did not arrive,
   **Reject** — the plan does not change and the clinic is notified to check
   the transaction ID and resubmit.
6. Clinic admins can see their own requests and statuses (pending / approved /
   rejected) on the Pricing page. Only the platform admin can approve, reject,
   or manually assign a plan (`POST /api/billing/plan`); clinic admins cannot
   upgrade themselves.

Payment requests are stored in the `paymentRequests` collection
(`{id, clinicId, plan, amount, currency, method, transactionId, senderName,
senderPhone, note, status, createdAt, reviewedAt, reviewedBy}`).

## Configuration (environment variables only)
Account details are **never hardcoded** — this is a public repository. Set
these in the hosting provider's env settings (Vercel → Project → Settings →
Environment Variables), then redeploy:

| Variable | Meaning |
|---|---|
| `PAYMENT_BANK_NAME` | Bank name shown to customers |
| `PAYMENT_ACCOUNT_TITLE` | Account title shown to customers |
| `PAYMENT_ACCOUNT_NUMBER` | Bank account number |
| `PAYMENT_IBAN` | IBAN |
| `PAYMENT_JAZZCASH_NUMBER` | JazzCash number |
| `PLATFORM_ADMIN_EMAIL` | Owner's login email — can review/approve payments |

If none of the payment variables are set, the Pricing page honestly shows
"payment details are being set up" with a contact link instead of fake
details. See `.env.example` for placeholder names. The owner must also have a
TokenTurn account with `PLATFORM_ADMIN_EMAIL` as its email (sign up normally,
then set the env var to that email).

## Verification checklist for the owner
- Match **amount + transaction ID + sender name** against the bank/JazzCash
  statement before approving. Never approve from a screenshot alone.
- Approve promptly; the customer is waiting for activation.
- If a customer says they paid but nothing arrived, reject with the
  notification guiding them to re-check the transaction ID, and ask them to
  contact support with the receipt.

## Future gateway option
If/when a merchant account exists (Safepay/PayFast Pakistan, JazzCash/Easypaisa
merchant, or Stripe if eligible), add a hosted checkout + signature-verified
webhook that writes the same kind of payment record and activates the plan
only on a verified `payment_succeeded` event. Keys stay in env vars/secure
vault. The manual flow above can remain as a fallback.
