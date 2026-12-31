export const ROLES = ["admin", "receptionist", "doctor"];
export const STATUSES = ["waiting", "in-consultation", "done", "no-show"];

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}
export function clean(value, max = 200) {
  return String(value ?? "").replace(/[<>]/g, "").trim().slice(0, max);
}
export function validateSignup(body) {
  const errors = {};
  if (clean(body.clinicName).length < 2) errors.clinicName = "Clinic name is required.";
  if (clean(body.name).length < 2) errors.name = "Your name is required.";
  if (!isEmail(body.email)) errors.email = "Enter a valid email address.";
  if (String(body.password || "").length < 8) errors.password = "Password must be at least 8 characters.";
  return errors;
}
export function validatePatient(body) {
  const errors = {};
  if (clean(body.name).length < 2) errors.name = "Patient name is required.";
  if (body.phone && !/^[+()\d\s-]{7,20}$/.test(clean(body.phone))) errors.phone = "Enter a valid phone number.";
  if (clean(body.reason).length < 3) errors.reason = "Reason for visit is required.";
  if (!["normal", "urgent"].includes(body.priority || "normal")) errors.priority = "Priority must be normal or urgent.";
  if (body.status && !STATUSES.includes(body.status)) errors.status = "Unknown status.";
  return errors;
}
export function validateMessage(body) {
  const errors = {};
  if (clean(body.name).length < 2) errors.name = "Your name is required.";
  if (!isEmail(body.email)) errors.email = "Enter a valid email address.";
  if (clean(body.subject).length < 3) errors.subject = "Subject is required.";
  if (clean(body.message).length < 10) errors.message = "Message must be at least 10 characters.";
  return errors;
}
export function hasErrors(errors) { return Object.keys(errors).length > 0; }
