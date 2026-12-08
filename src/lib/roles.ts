import type { User } from "@auth0/nextjs-auth0/types";

export const ROLES_CLAIM = "https://sgcyberrun/roles";
export const ADMIN_ROLE = "admin";

export function readRoles(user: User | null | undefined): string[] {
  if (!user) return [];
  const value: unknown = user[ROLES_CLAIM];
  if (!Array.isArray(value)) return [];
  return value.filter((role): role is string => typeof role === "string");
}

/** Comma-separated emails in ADMIN_EMAILS — reliable while Auth0 Actions are settling. */
export function adminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS?.trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdmin(user: User | null | undefined): boolean {
  if (!user) return false;
  if (readRoles(user).includes(ADMIN_ROLE)) return true;
  const email = user.email?.trim().toLowerCase();
  if (!email) return false;
  return adminEmails().includes(email);
}
