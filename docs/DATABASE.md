# TokenTurn data model

TokenTurn ships with a repository layer (`lib/db.js`) with two adapters:

1. **Local JSON file** (`data/db.json`, gitignored) for development — seeded automatically with a demo clinic.
2. **Vercel Blob JSON document** in production when `BLOB_READ_WRITE_TOKEN` is set — a single JSON document with serialised read-modify-write and a version check. This keeps hosting free on Vercel's Hobby tier.

> Honest note: MongoDB/MySQL are **not** connected in this deployment. The schema below maps 1:1 to collections/tables so the project can migrate when a free hosted database is connected.

## Collections / tables

### clinics
`id, name, tokenPrefix, avgMinutes, demo, createdAt`

### users
`id, clinicId (FK), name, email (unique), role (admin|receptionist|doctor), passwordHash (scrypt), demo, createdAt`

### patients
`id, clinicId (FK), number, token, name, phone, reason, visitType, priority (normal|urgent), status (waiting|in-consultation|done|no-show), notes, doctorId (FK), createdAt, calledAt, completedAt, demo`

### messages
`id, name, email, subject, message, read, createdAt`

### counters
`clinicId (PK), date, seq` — daily token sequence per clinic.

## Migration path
- MongoDB: one collection per table above; add indexes on `users.email`, `patients.clinicId+status`, `patients.clinicId+createdAt`.
- MySQL: same tables with foreign keys; `counters` becomes a row updated in a transaction when issuing tokens.
- Only `lib/db.js` needs to change; API routes use `loadDb()` / `mutate()` and stay untouched.
