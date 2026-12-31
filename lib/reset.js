import crypto from "node:crypto";
import { hashPassword } from "./auth.js";
import { siteUrl } from "./email.js";

// Password-reset tokens: the raw token goes in the emailed link only;
// the db stores its SHA-256 hash, a 1-hour expiry and a used marker.
export const RESET_TTL_MS = 60 * 60 * 1000;

export function hashResetToken(token) {
  return crypto.createHash("sha256").update(String(token || "")).digest("hex");
}
export function createResetToken(now = Date.now()) {
  const token = crypto.randomBytes(32).toString("hex");
  return { token, tokenHash: hashResetToken(token), expiresAt: new Date(now + RESET_TTL_MS).toISOString() };
}
export function resetUrl(token, env = process.env) {
  return `${siteUrl(env)}/reset-password?token=${encodeURIComponent(token)}`;
}
export function isResetUsable(record, now = Date.now()) {
  return Boolean(record && !record.usedAt && new Date(record.expiresAt).getTime() > now);
}
export function findReset(db, token) {
  const hash = hashResetToken(token);
  return (db.passwordResets || []).find((r) => r.tokenHash === hash) || null;
}
// Creates a reset record for the user (invalidating earlier unused ones).
// Returns the raw token for the email link; never store/return it elsewhere.
export function issueReset(db, userId, now = Date.now()) {
  db.passwordResets ||= [];
  for (const r of db.passwordResets) if (r.userId === userId && !r.usedAt) r.usedAt = new Date(now).toISOString();
  const { token, tokenHash, expiresAt } = createResetToken(now);
  db.passwordResets.unshift({
    id: `reset_${crypto.randomBytes(8).toString("hex")}`,
    userId, tokenHash, expiresAt, usedAt: null, createdAt: new Date(now).toISOString(),
  });
  db.passwordResets = db.passwordResets.slice(0, 500);
  return token;
}
// Applies a reset: validates token + password, sets the new hash, marks the
// token used and invalidates the user's other tokens. Returns {user} or {error,status}.
export function applyReset(db, token, password, now = Date.now()) {
  if (String(password || "").length < 8) return { error: "Password must be at least 8 characters.", status: 422 };
  const record = findReset(db, token);
  if (!isResetUsable(record, now)) return { error: "This reset link is invalid or has expired. Please request a new one.", status: 400 };
  const user = (db.users || []).find((u) => u.id === record.userId);
  if (!user) return { error: "This reset link is invalid or has expired. Please request a new one.", status: 400 };
  user.passwordHash = hashPassword(password);
  for (const r of db.passwordResets) if (r.userId === user.id && !r.usedAt) r.usedAt = new Date(now).toISOString();
  return { user };
}
