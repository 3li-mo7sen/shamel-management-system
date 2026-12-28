import type { SystemSettings, UserAccount } from "../types/shamel";

/**
 * Simple deterministic salted hash for client-side production-mode authentication.
 * (In Term 2 ASP.NET Core backend, replaced by ASP.NET Core Identity PBKDF2/Argon2.)
 */
export function hashPassword(plain: string): string {
  const salted = `shamel_lu_2026::${plain}`;
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `sh_${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`;
}

export const INITIAL_SETTINGS: SystemSettings = {
  monthlyPointsAllowance: 1800,
  pointToEgpRate: 0.5,
  academicYear: "2026/2027",
  admissionOpen: true,
};

/**
 * Clean-slate production initialization:
 * Zero pre-seeded buildings, apartments, students, menus, bookings, or tickets.
 * Only the primary System Administrator account is provisioned to bootstrap the system.
 */
export const INITIAL_ADMIN_USER: UserAccount = {
  id: "usr-root-admin",
  usernameOrNid: "admin",
  email: "admin@shamel.edu",
  passwordHash: hashPassword("Admin@2026"),
  fullName: { en: "Ali Mohsen", ar: "علي محسن" },
  role: "admin",
  isActive: true,
  avatarInitials: "AM",
  avatarBg: "#1a234e",
  createdAt: "2026-12-28 00:00",
};
