import test from "node:test";
import assert from "node:assert/strict";
import { formatToken, suggestPriority, predictWait, daySummary, queueOrder, analytics } from "../lib/smart.js";
import { hashPassword, verifyPassword, createSession, readSession } from "../lib/auth.js";
import { validateSignup, validatePatient, validateMessage } from "../lib/validate.js";

test("token numbering pads and cleans prefix", () => {
  assert.equal(formatToken("A", 14), "A-014");
  assert.equal(formatToken("opd!", 3), "OPD-003");
  assert.equal(formatToken("", 1), "A-001");
});

test("triage suggests urgent for red-flag keywords with explanation", () => {
  const r = suggestPriority("Patient has chest pain since morning");
  assert.equal(r.priority, "urgent");
  assert.match(r.explanation, /chest pain/);
  assert.equal(suggestPriority("saans lene mein takleef").priority, "urgent");
  assert.equal(suggestPriority("routine checkup").priority, "normal");
});

test("queue order: in-consultation, urgent waiting, then normal by arrival", () => {
  const mk = (id, status, priority, mins) => ({ id, status, priority, createdAt: new Date(Date.now() - mins * 60000).toISOString() });
  const ordered = queueOrder([mk("n1", "waiting", "normal", 30), mk("u1", "waiting", "urgent", 5), mk("c1", "in-consultation", "normal", 40), mk("d1", "done", "normal", 60)]);
  assert.deepEqual(ordered.map((p) => p.id), ["c1", "u1", "n1", "d1"]);
});

test("wait prediction sums expected durations ahead", () => {
  const now = Date.now();
  const mk = (id, status, visitType, minsAgo) => ({ id, status, visitType, priority: "normal", createdAt: new Date(now - minsAgo * 60000).toISOString() });
  const patients = [mk("a", "in-consultation", "general", 30), mk("b", "waiting", "dental", 20), mk("c", "waiting", "general", 10)];
  // general 10 + dental 20 ahead of c
  assert.equal(predictWait(patients[2], patients), 30);
  assert.equal(predictWait(patients[0], patients), 0);
});

test("day summary counts and text", () => {
  const now = Date.now();
  const mk = (status, created, called) => ({ status, priority: "normal", createdAt: new Date(now - created * 60000).toISOString(), calledAt: called ? new Date(now - called * 60000).toISOString() : null });
  const s = daySummary([mk("done", 60, 40), mk("done", 50, 30), mk("no-show", 40, null), mk("waiting", 10, null)], "Noor Clinic");
  assert.equal(s.seen, 2); assert.equal(s.noShows, 1); assert.equal(s.waiting, 1);
  assert.equal(s.avgWait, 20);
  assert.match(s.text, /Noor Clinic saw 2 patients/);
});

test("password hashing verifies and rejects wrong password", () => {
  const stored = hashPassword("Secret123");
  assert.ok(!stored.includes("Secret123"));
  assert.equal(verifyPassword("Secret123", stored), true);
  assert.equal(verifyPassword("wrong", stored), false);
});

test("session token round-trips and rejects tampering", () => {
  const token = createSession("user-1");
  assert.equal(readSession(token).uid, "user-1");
  assert.equal(readSession(token + "x"), null);
  assert.equal(readSession("garbage"), null);
});

test("validation catches bad signup, patient and message", () => {
  assert.ok(validateSignup({ clinicName: "", name: "A", email: "bad", password: "short" }).email);
  assert.equal(Object.keys(validateSignup({ clinicName: "Noor Clinic", name: "Ali", email: "a@b.com", password: "longenough" })).length, 0);
  assert.ok(validatePatient({ name: "", reason: "", phone: "abc!" }).name);
  assert.ok(validateMessage({ name: "Ali", email: "a@b.com", subject: "Hi", message: "short" }).message);
});

test("analytics counts today/week, no-show rate and doctors", () => {
  const now = Date.now();
  const mk = (status, created, called, completed, doctorId) => ({
    status, visitType: "general", priority: "normal", doctorId,
    createdAt: new Date(now - created * 60000).toISOString(),
    calledAt: called ? new Date(now - called * 60000).toISOString() : null,
    completedAt: completed ? new Date(now - completed * 60000).toISOString() : null,
  });
  const patients = [mk("done", 60, 40, 30, "doc1"), mk("done", 50, 30, 20, "doc1"), mk("no-show", 40, null, null, null), mk("waiting", 10, null, null, null)];
  const a = analytics(patients, [{ id: "doc1", name: "Dr Sara", role: "doctor" }]);
  assert.equal(a.week, 4);
  assert.equal(a.noShowRate, 33);
  assert.equal(a.doctors[0].seen, 2);
  assert.equal(a.doctors[0].avgMinutes, 10);
  assert.ok(a.peakHours.length >= 1);
});
