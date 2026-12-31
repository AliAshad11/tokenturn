import { json, requirePlatformAdmin } from "@/lib/api";
import { publicUser } from "@/lib/auth";

// Platform-admin overview: every clinic/user, recent payment events,
// contact messages and email log, plus totals. No password hashes.
export async function GET(req) {
  const auth = await requirePlatformAdmin(req);
  if (auth.error) return auth.error;
  const db = auth.db;
  const clinics = db.clinics.map((c) => ({
    ...c,
    userCount: db.users.filter((u) => u.clinicId === c.id).length,
    patientCount: db.patients.filter((p) => p.clinicId === c.id).length,
  }));
  const completed = (db.paymentEvents || []).filter((e) => e.status === "completed");
  return json({
    clinics,
    users: db.users.map(publicUser),
    paymentEvents: (db.paymentEvents || []).slice(0, 50),
    messages: (db.messages || []).slice(0, 50),
    emailLog: (db.emailLog || []).slice(0, 50),
    totals: {
      clinics: db.clinics.length,
      users: db.users.length,
      patients: db.patients.length,
      messages: (db.messages || []).length,
      paymentEvents: (db.paymentEvents || []).length,
      completedPayments: completed.length,
      revenueUSD: completed.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
      emailsLogged: (db.emailLog || []).length,
    },
  });
}
