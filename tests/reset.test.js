import test from "node:test";
import assert from "node:assert/strict";
import { createResetToken, hashResetToken, isResetUsable, issueReset, applyReset, resetUrl, RESET_TTL_MS } from "../lib/reset.js";
import { verifyPassword, hashPassword } from "../lib/auth.js";

const mkDb = () => ({
  users: [{ id: "u1", email: "a@b.example", passwordHash: hashPassword("OldPass123") }],
  passwordResets: [],
});

test("reset token is 32-byte hex, stored only as sha256 hash, 1h expiry", () => {
  const now = Date.now();
  const { token, tokenHash, expiresAt } = createResetToken(now);
  assert.match(token, /^[0-9a-f]{64}$/);
  assert.equal(tokenHash, hashResetToken(token));
  assert.notEqual(tokenHash, token);
  assert.equal(new Date(expiresAt).getTime() - now, RESET_TTL_MS);
  assert.equal(resetUrl(token, {}), `https://tokenturn.vercel.app/reset-password?token=${token}`);
});

test("isResetUsable rejects used and expired records", () => {
  const now = Date.now();
  assert.equal(isResetUsable({ usedAt: null, expiresAt: new Date(now + 1000).toISOString() }, now), true);
  assert.equal(isResetUsable({ usedAt: new Date(now).toISOString(), expiresAt: new Date(now + 1000).toISOString() }, now), false);
  assert.equal(isResetUsable({ usedAt: null, expiresAt: new Date(now - 1000).toISOString() }, now), false);
  assert.equal(isResetUsable(null, now), false);
});

test("issue + apply resets password, token single-use, others invalidated", () => {
  const db = mkDb();
  const first = issueReset(db, "u1");
  const second = issueReset(db, "u1"); // invalidates first
  assert.equal(db.passwordResets.length, 2);
  assert.ok(!JSON.stringify(db.passwordResets).includes(second));

  assert.equal(applyReset(db, first, "NewPass123").status, 400); // superseded
  assert.equal(applyReset(db, second, "short").status, 422); // weak password, token not consumed
  const r = applyReset(db, second, "NewPass123");
  assert.equal(r.user.id, "u1");
  assert.equal(verifyPassword("NewPass123", db.users[0].passwordHash), true);
  assert.equal(verifyPassword("OldPass123", db.users[0].passwordHash), false);
  assert.equal(applyReset(db, second, "Another123").status, 400); // reuse rejected
  assert.ok(db.passwordResets.every((x) => x.usedAt));
});

test("expired token cannot reset", () => {
  const db = mkDb();
  const past = Date.now() - RESET_TTL_MS - 1000;
  const token = issueReset(db, "u1", past);
  assert.equal(applyReset(db, token, "NewPass123").status, 400);
  assert.equal(verifyPassword("OldPass123", db.users[0].passwordHash), true);
});
