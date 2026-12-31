import test from "node:test";
import assert from "node:assert/strict";
import { paymentInfo, isPlatformAdmin, validatePaymentRequest, createPaymentRequest, reviewPaymentRequest } from "../lib/payments.js";
import { planById } from "../lib/plans.js";

const freshDb = () => ({
  clinics: [{ id: "c1", name: "Test Clinic", plan: "free" }],
  notifications: [], paymentRequests: [],
});
const validBody = { plan: "pro", method: "jazzcash", transactionId: "TID123456", senderName: "Ali Raza", senderPhone: "0300 1234567", note: "" };

test("payment info comes only from env and reports unconfigured", () => {
  assert.deepEqual(paymentInfo({}), { configured: false });
  const info = paymentInfo({
    PAYMENT_BANK_NAME: "Example Bank", PAYMENT_ACCOUNT_TITLE: "Example Title",
    PAYMENT_ACCOUNT_NUMBER: "00000000000000000", PAYMENT_IBAN: "PK00XXXX0000000000000000",
    PAYMENT_JAZZCASH_NUMBER: "03000000000",
  });
  assert.equal(info.configured, true);
  assert.equal(info.bank.iban, "PK00XXXX0000000000000000");
  assert.equal(info.jazzcash.number, "03000000000");
});

test("platform admin matches PLATFORM_ADMIN_EMAIL case-insensitively", () => {
  assert.equal(isPlatformAdmin({ email: "Owner@Example.com" }, { PLATFORM_ADMIN_EMAIL: "owner@example.com" }), true);
  assert.equal(isPlatformAdmin({ email: "other@example.com" }, { PLATFORM_ADMIN_EMAIL: "owner@example.com" }), false);
  assert.equal(isPlatformAdmin({ email: "owner@example.com" }, {}), false);
});

test("payment request validation catches bad plan, method, transaction, sender", () => {
  const errors = validatePaymentRequest({ plan: "free", method: "card", transactionId: "x", senderName: "", senderPhone: "abc!" });
  assert.ok(errors.plan); assert.ok(errors.method); assert.ok(errors.transactionId);
  assert.ok(errors.senderName); assert.ok(errors.senderPhone);
  assert.deepEqual(validatePaymentRequest(validBody), {});
});

test("create payment request prices from plan and rejects duplicate transaction", () => {
  const db = freshDb();
  const r = createPaymentRequest(db, { clinicId: "c1", submittedBy: "admin@c1.example", body: { ...validBody, amount: 1 } });
  assert.equal(r.request.status, "pending");
  assert.equal(r.request.amount, planById("pro").pricePKR);
  assert.equal(r.request.currency, "PKR");
  const dup = createPaymentRequest(db, { clinicId: "c1", body: { ...validBody, transactionId: " tid123456 " } });
  assert.equal(dup.status, 409);
  assert.equal(db.paymentRequests.length, 1);
});

test("approval activates plan and notifies; double review is rejected", () => {
  const db = freshDb();
  const { request } = createPaymentRequest(db, { clinicId: "c1", body: validBody });
  const reviewed = reviewPaymentRequest(db, { requestId: request.id, status: "approved", reviewerEmail: "owner@example.com" });
  assert.equal(reviewed.request.status, "approved");
  assert.equal(reviewed.request.reviewedBy, "owner@example.com");
  assert.ok(reviewed.request.reviewedAt);
  assert.equal(db.clinics[0].plan, "pro");
  assert.equal(db.notifications[0].type, "billing");
  assert.match(db.notifications[0].title, /approved/i);
  assert.equal(reviewPaymentRequest(db, { requestId: request.id, status: "rejected" }).status, 409);
});

test("rejection keeps plan, notifies, and allows resubmitting same transaction", () => {
  const db = freshDb();
  const { request } = createPaymentRequest(db, { clinicId: "c1", body: validBody });
  const reviewed = reviewPaymentRequest(db, { requestId: request.id, status: "rejected", reviewerEmail: "owner@example.com" });
  assert.equal(reviewed.request.status, "rejected");
  assert.equal(db.clinics[0].plan, "free");
  assert.match(db.notifications[0].title, /could not be verified/i);
  const again = createPaymentRequest(db, { clinicId: "c1", body: validBody });
  assert.equal(again.request.status, "pending");
  assert.equal(reviewPaymentRequest(db, { requestId: "missing", status: "approved" }).status, 404);
  assert.equal(reviewPaymentRequest(db, { requestId: again.request.id, status: "maybe" }).status, 422);
});
