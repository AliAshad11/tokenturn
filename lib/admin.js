import { clean } from "./validate.js";

// Platform admin = the TokenTurn owner, identified by PLATFORM_ADMIN_EMAIL.
// This is separate from a clinic's own "admin" role.
export function isPlatformAdmin(user, env = process.env) {
  const email = clean(env.PLATFORM_ADMIN_EMAIL, 120).toLowerCase();
  return Boolean(email && user?.email && user.email.toLowerCase() === email);
}
