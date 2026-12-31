import { id, notify } from "./db.js";
import { planById } from "./plans.js";
import { clean } from "./validate.js";

// Manual direct payments: customers transfer to the owner's bank account or
// JazzCash, submit the transaction ID, and the platform admin verifies the
// money arrived before approving. Account details live ONLY in server env
// vars (never in code — this is a public repo). See docs/PAYMENTS.md.

export const PAYMENT_METHODS = ["bank", "jazzcash"];

export function paymentInfo(env = process.env) {
  const bank = {
    bankName: clean(env.PAYMENT_BANK_NAME, 80),
    accountTitle: clean(env.PAYMENT_ACCOUNT_TITLE, 80),
    accountNumber: clean(env.PAYMENT_ACCOUNT_NUMBER, 40),
    iban: clean(env.PAYMENT_IBAN, 40),
  };
  const jazzcashNumber = clean(env.PAYMENT_JAZZCASH_NUMBER, 20);
  const configured = Boolean((bank.accountNumber || bank.iban) || jazzcashNumber);
  if (!configured) return { configured: false };
  return { configured: true, bank, jazzcash: { number: jazzcashNumber } };
}

export function isPlatformAdmin(user, env = process.env) {
  const email = clean(env.PLATFORM_ADMIN_EMAIL, 120).toLowerCase();
  return Boolean(email && user?.email && user.email.toLowerCase() === email);
}

export function validatePaymentRequest(body = {}) {
  const errors = {};
  const plan = planById(body.plan);
  if (!plan) errors.plan = "Choose a plan.";
  else if (plan.pricePKR <= 0) errors.plan = "The Free plan needs no payment.";
  if (!PAYMENT_METHODS.includes(body.method)) errors.method = "Choose bank transfer or JazzCash.";
  const transactionId = clean(body.transactionId, 60);
  if (transactionId.length < 4) errors.transactionId = "Enter the transaction ID from your bank/JazzCash receipt.";
  if (clean(body.senderName, 80).length < 2) errors.senderName = "Enter the sender name.";
  const senderPhone = clean(body.senderPhone, 20);
  if (senderPhone && !/^[+()[\d][\d\s-]{6,19}$/.test(senderPhone)) errors.senderPhone = "Enter a valid phone number.";
  return errors;
}

const normTx = (v) => clean(v, 60).toUpperCase().replace(/\s+/g, "");

// Creates a pending request in db. Returns {request} or {error, status, errors}.
export function createPaymentRequest(db, { clinicId, submittedBy, body }) {
  const errors = validatePaymentRequest(body);
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", status: 422, errors };
  const plan = planById(body.plan);
  db.paymentRequests ||= [];
  const duplicate = db.paymentRequests.some(
    (r) => r.status !== "rejected" && normTx(r.transactionId) === normTx(body.transactionId)
  );
  if (duplicate) return { error: "This transaction ID has already been submitted.", status: 409 };
  const request = {
    id: id("pay"),
    clinicId,
    submittedBy: submittedBy || null,
    plan: plan.id,
    amount: plan.pricePKR,
    currency: "PKR",
    method: body.method,
    transactionId: clean(body.transactionId, 60),
    senderName: clean(body.senderName, 80),
    senderPhone: clean(body.senderPhone, 20),
    note: clean(body.note, 300),
    status: "pending",
    createdAt: new Date().toISOString(),
    reviewedAt: null,
    reviewedBy: null,
  };
  db.paymentRequests.unshift(request);
  return { request };
}

// Platform-admin review. Approval activates the clinic plan; both outcomes
// notify the clinic. Returns {request, clinic} or {error, status}.
export function reviewPaymentRequest(db, { requestId, status, reviewerEmail }) {
  if (!["approved", "rejected"].includes(status)) return { error: "Status must be approved or rejected.", status: 422 };
  db.paymentRequests ||= [];
  const request = db.paymentRequests.find((r) => r.id === requestId);
  if (!request) return { error: "Payment request not found.", status: 404 };
  if (request.status !== "pending") return { error: `This request was already ${request.status}.`, status: 409 };
  const clinic = db.clinics.find((c) => c.id === request.clinicId);
  if (!clinic) return { error: "Clinic for this request no longer exists.", status: 404 };
  request.status = status;
  request.reviewedAt = new Date().toISOString();
  request.reviewedBy = reviewerEmail || null;
  if (status === "approved") {
    clinic.plan = request.plan;
    clinic.planUpdatedAt = request.reviewedAt;
    notify(db, clinic.id, "billing", "Payment approved — plan activated",
      `Your ${request.method === "jazzcash" ? "JazzCash" : "bank transfer"} payment (transaction ${request.transactionId}) was verified. ${clinic.name} is now on the ${planById(request.plan)?.name || request.plan} plan.`);
  } else {
    notify(db, clinic.id, "billing", "Payment could not be verified",
      `We could not verify transaction ${request.transactionId} for the ${planById(request.plan)?.name || request.plan} plan, so it was not activated. Please check the transaction ID and submit again, or contact us.`);
  }
  return { request, clinic };
}

export function publicPaymentRequest(request, clinicName) {
  return clinicName ? { ...request, clinicName } : { ...request };
}
