// TokenTurn smart features: transparent local logic (no external AI service).
// Every suggestion can be explained and overridden by clinic staff.

export const VISIT_TYPES = [
  { id: "general", label: "General consultation", minutes: 10 },
  { id: "follow-up", label: "Follow-up", minutes: 7 },
  { id: "child", label: "Child check-up", minutes: 12 },
  { id: "dental", label: "Dental", minutes: 20 },
  { id: "physio", label: "Physiotherapy", minutes: 25 },
  { id: "lab", label: "Lab report review", minutes: 5 },
];

export function visitMinutes(visitType, fallback = 10) {
  return VISIT_TYPES.find((v) => v.id === visitType)?.minutes ?? fallback;
}

export function formatToken(prefix, number) {
  const clean = String(prefix || "A").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3) || "A";
  return `${clean}-${String(number).padStart(3, "0")}`;
}

const URGENT_RULES = [
  { words: ["chest pain", "heart pain", "seene mein dard"], reason: "chest pain needs prompt assessment" },
  { words: ["breathing", "breathless", "saans", "asthma attack"], reason: "breathing difficulty can worsen quickly" },
  { words: ["bleeding", "blood loss", "khoon"], reason: "active bleeding should be seen urgently" },
  { words: ["unconscious", "fainted", "behosh", "seizure", "fits"], reason: "loss of consciousness or seizure is high priority" },
  { words: ["severe pain", "unbearable", "shadeed dard"], reason: "severe pain suggests urgent review" },
  { words: ["high fever", "tez bukhar", "104", "103"], reason: "very high fever should be checked soon" },
  { words: ["injury", "accident", "fracture", "chot"], reason: "injuries may need immediate care" },
  { words: ["vomiting blood", "pregnant pain", "labour", "labor"], reason: "this symptom needs urgent attention" },
];

export function suggestPriority(reason = "") {
  const text = String(reason).toLowerCase();
  for (const rule of URGENT_RULES) {
    const hit = rule.words.find((w) => text.includes(w));
    if (hit) {
      return { priority: "urgent", matched: hit, explanation: `Suggested urgent because “${hit}” — ${rule.reason}. Staff can override.` };
    }
  }
  return { priority: "normal", matched: null, explanation: "No urgent keywords found, so normal priority is suggested. Staff can override." };
}

export function queueOrder(patients) {
  const rank = { "in-consultation": 0, waiting: 1, done: 2, "no-show": 3 };
  return [...patients].sort((a, b) => {
    if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
    if (a.status === "waiting" && a.priority !== b.priority) return a.priority === "urgent" ? -1 : 1;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
}

export function averageDurations(patients, fallback = 10) {
  const groups = {};
  for (const p of patients) {
    if (p.status === "done" && p.calledAt && p.completedAt) {
      const mins = (new Date(p.completedAt) - new Date(p.calledAt)) / 60000;
      if (mins > 0 && mins < 180) (groups[p.visitType] ||= []).push(mins);
    }
  }
  const averages = {};
  for (const v of VISIT_TYPES) {
    const list = groups[v.id];
    averages[v.id] = list?.length
      ? Math.round((list.reduce((s, n) => s + n, 0) / list.length) * 10) / 10
      : visitMinutes(v.id, fallback);
  }
  return averages;
}

export function predictWait(patient, patients, fallback = 10) {
  if (patient.status !== "waiting") return 0;
  const averages = averageDurations(patients, fallback);
  const ordered = queueOrder(patients.filter((p) => ["waiting", "in-consultation"].includes(p.status)));
  let minutes = 0;
  for (const ahead of ordered) {
    if (ahead.id === patient.id) break;
    minutes += averages[ahead.visitType] ?? fallback;
  }
  return Math.max(0, Math.round(minutes));
}

export function daySummary(patients, clinicName = "Your clinic") {
  const done = patients.filter((p) => p.status === "done");
  const noShows = patients.filter((p) => p.status === "no-show");
  const waiting = patients.filter((p) => p.status === "waiting");
  const waits = done
    .filter((p) => p.calledAt)
    .map((p) => (new Date(p.calledAt) - new Date(p.createdAt)) / 60000)
    .filter((n) => n >= 0 && n < 600);
  const avgWait = waits.length ? Math.round(waits.reduce((s, n) => s + n, 0) / waits.length) : 0;
  const hours = {};
  for (const p of patients) {
    const h = new Date(p.createdAt).getHours();
    hours[h] = (hours[h] || 0) + 1;
  }
  const peak = Object.entries(hours).sort((a, b) => b[1] - a[1])[0];
  const peakLabel = peak ? `${String(peak[0]).padStart(2, "0")}:00–${String((Number(peak[0]) + 1) % 24).padStart(2, "0")}:00 (${peak[1]} arrivals)` : "no arrivals yet";
  const urgent = patients.filter((p) => p.priority === "urgent").length;
  const text = `${clinicName} saw ${done.length} patient${done.length === 1 ? "" : "s"} today, with ${waiting.length} still waiting and ${noShows.length} no-show${noShows.length === 1 ? "" : "s"}. Average wait before being called was ${avgWait} minute${avgWait === 1 ? "" : "s"}. Peak arrival time was ${peakLabel}. ${urgent} urgent case${urgent === 1 ? " was" : "s were"} prioritised.`;
  return { seen: done.length, waiting: waiting.length, noShows: noShows.length, avgWait, peakLabel, urgent, text };
}

export function analytics(patients, users = []) {
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const todayList = patients.filter((p) => p.createdAt.slice(0, 10) === today);
  const weekList = patients.filter((p) => new Date(p.createdAt).getTime() >= weekAgo);
  const done = weekList.filter((p) => p.status === "done");
  const waits = done.filter((p) => p.calledAt).map((p) => (new Date(p.calledAt) - new Date(p.createdAt)) / 60000).filter((n) => n >= 0 && n < 600);
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, count: 0 }));
  for (const p of weekList) hours[new Date(p.createdAt).getHours()].count += 1;
  const finished = weekList.filter((p) => ["done", "no-show"].includes(p.status)).length;
  const doctors = users.filter((u) => u.role === "doctor").map((u) => {
    const mine = done.filter((p) => p.doctorId === u.id);
    const durations = mine.filter((p) => p.calledAt && p.completedAt).map((p) => (new Date(p.completedAt) - new Date(p.calledAt)) / 60000).filter((n) => n > 0 && n < 180);
    return { id: u.id, name: u.name, seen: mine.length, avgMinutes: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0 };
  });
  return {
    today: todayList.length, week: weekList.length,
    avgWait: waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : 0,
    noShowRate: finished ? Math.round((weekList.filter((p) => p.status === "no-show").length / finished) * 100) : 0,
    peakHours: hours.filter((h) => h.count > 0).sort((a, b) => b.count - a.count).slice(0, 5),
    hourly: hours, doctors,
    byVisitType: VISIT_TYPES.map((v) => ({ id: v.id, label: v.label, count: weekList.filter((p) => p.visitType === v.id).length })),
  };
}
