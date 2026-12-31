import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { hashPassword } from "./auth.js";
import { formatToken } from "./smart.js";

// Repository layer with two adapters:
// 1) Local JSON file (data/db.json) for development.
// 2) Vercel Blob JSON document when BLOB_READ_WRITE_TOKEN is set (production).
// Schema mirrors collections that map cleanly to MongoDB/MySQL (docs/DATABASE.md).

const BLOB_NAME = "tokenturn-db.json";
let queue = Promise.resolve();

export function id(prefix = "id") {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

function seed() {
  const now = Date.now();
  const at = (minsAgo) => new Date(now - minsAgo * 60000).toISOString();
  const clinic = { id: "demo-clinic", name: "Noor Family Clinic (Demo)", tokenPrefix: "A", avgMinutes: 10, plan: "pro", subscriptionStatus: "active", paddleCustomerId: null, paddleSubscriptionId: null, disabled: false, demo: true, createdAt: at(60 * 24) };
  const users = [
    { id: "demo-admin", clinicId: clinic.id, name: "Ayesha Admin", email: "admin@tokenturn.demo", role: "admin", passwordHash: hashPassword("Demo1234!"), demo: true, createdAt: at(60 * 24) },
    { id: "demo-reception", clinicId: clinic.id, name: "Bilal Reception", email: "reception@tokenturn.demo", role: "receptionist", passwordHash: hashPassword("Demo1234!"), demo: true, createdAt: at(60 * 24) },
    { id: "demo-doctor", clinicId: clinic.id, name: "Dr Sara Khan", email: "doctor@tokenturn.demo", role: "doctor", passwordHash: hashPassword("Demo1234!"), demo: true, createdAt: at(60 * 24) },
  ];
  const sample = [
    ["Fatima Noor", "Follow-up for blood pressure", "follow-up", "normal", "done", 95, 80, 72],
    ["Ahmed Raza", "Fever and sore throat", "general", "normal", "done", 78, 66, 55],
    ["Maryam Ali", "Child vaccination check", "child", "normal", "in-consultation", 42, 12, null],
    ["Usman Tariq", "Severe back pain since morning", "general", "urgent", "waiting", 25, null, null],
    ["Hira Shahid", "Lab report review", "lab", "normal", "waiting", 18, null, null],
    ["Imran Sheikh", "Dental pain", "dental", "normal", "waiting", 9, null, null],
  ];
  const patients = sample.map(([name, reason, visitType, priority, status, created, called, completed], i) => ({
    id: `demo-patient-${i + 1}`, clinicId: clinic.id, number: i + 1, token: formatToken("A", i + 1),
    name, phone: "", reason, visitType, priority, status, notes: status === "done" ? "Seen and advised." : "",
    createdAt: at(created), calledAt: called ? at(called) : null, completedAt: completed ? at(completed) : null,
    doctorId: status === "done" || status === "in-consultation" ? "demo-doctor" : null, demo: true,
  }));
  const today = new Date().toISOString().slice(0, 10);
  return {
    version: 1, clinics: [clinic], users, patients,
    notifications: [{ id: "demo-notif-1", clinicId: clinic.id, type: "info", title: "Welcome to TokenTurn", body: "Urgent patients, long queues and completed visits will appear here.", readBy: [], createdAt: at(120) }],
    messages: [{ id: "demo-message-1", name: "Demo Visitor", email: "visitor@example.com", subject: "Trying TokenTurn", message: "This is a seeded demo message so admins can see the inbox working.", read: false, createdAt: at(180) }],
    paymentEvents: [], processedEvents: [], emailLog: [], passwordResets: [],
    counters: { [clinic.id]: { date: today, seq: patients.length } },
  };
}

async function localPath() {
  const dir = path.join(process.cwd(), "data");
  try { await fs.mkdir(dir, { recursive: true }); return path.join(dir, "db.json"); }
  catch { return path.join(os.tmpdir(), "tokenturn-db.json"); }
}

async function loadLocal() {
  const file = await localPath();
  try {
    const db = JSON.parse(await fs.readFile(file, "utf8"));
    if (!db.clinics) throw new Error("bad db");
    return db;
  } catch {
    const db = seed();
    await saveLocal(db);
    return db;
  }
}
async function saveLocal(db) {
  const file = await localPath();
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, file);
}

async function loadBlob() {
  // Private store only: the DB holds password hashes and patient data,
  // so it must never be readable from a public URL.
  const { get } = await import("@vercel/blob");
  try {
    const result = await get(BLOB_NAME, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    return JSON.parse(await new Response(result.stream).text());
  } catch { return null; }
}
async function saveBlob(db) {
  const { put } = await import("@vercel/blob");
  await put(BLOB_NAME, JSON.stringify(db), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
}

const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

function ensureShape(db) {
  db.notifications ||= []; db.messages ||= []; db.counters ||= {};
  db.paymentEvents ||= []; db.processedEvents ||= []; db.emailLog ||= []; db.passwordResets ||= [];
  delete db.paymentRequests; // manual payments removed; tolerate old DBs
  for (const c of db.clinics) {
    c.plan ||= "free";
    c.subscriptionStatus ??= null;
    c.paddleCustomerId ??= null;
    c.paddleSubscriptionId ??= null;
    c.disabled ??= false;
  }
  return db;
}
export async function loadDb() {
  if (!useBlob()) return ensureShape(await loadLocal());
  const db = await loadBlob();
  if (db?.clinics) return ensureShape(db);
  const fresh = seed();
  await saveBlob(fresh);
  return fresh;
}

async function saveDb(db) {
  db.version = (db.version || 0) + 1;
  if (useBlob()) await saveBlob(db); else await saveLocal(db);
}

// Serialised read-modify-write. For Blob, re-checks version before writing
// and retries once if another request wrote in between.
export function mutate(fn) {
  const run = async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const db = await loadDb();
      const version = db.version;
      const result = await fn(db);
      if (useBlob() && attempt === 0) {
        const current = await loadBlob();
        if (current && current.version !== version) continue;
      }
      await saveDb(db);
      return result;
    }
    throw new Error("Database busy, please retry.");
  };
  queue = queue.then(run, run);
  return queue;
}

export function nextToken(db, clinic) {
  const today = new Date().toISOString().slice(0, 10);
  const counter = db.counters[clinic.id] || { date: today, seq: 0 };
  if (counter.date !== today) { counter.date = today; counter.seq = 0; }
  counter.seq += 1;
  db.counters[clinic.id] = counter;
  return { number: counter.seq, token: formatToken(clinic.tokenPrefix, counter.seq) };
}

export function notify(db, clinicId, type, title, body) {
  db.notifications ||= [];
  db.notifications.unshift({ id: id("notif"), clinicId, type, title, body, readBy: [], createdAt: new Date().toISOString() });
  db.notifications = db.notifications.slice(0, 200);
}
