import { fileStore, addRegistration } from "@/lib/file-store";
import { postgresStore } from "@/lib/postgres-store";
import type { Registration, RegistrationStatus, RunnerType } from "@/lib/types";

export { addRegistration };

export function cleanCompany(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const company = value.trim().replace(/\s+/g, " ");
  if (company.length < 1 || company.length > 120) return null;
  return company;
}

export function cleanFirstName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 80) return null;
  return name;
}

type RegistrationInput = {
  eventId: string;
  userId: string;
  name: string;
  email: string;
  company: string;
  runnerType: RunnerType;
};

type RegistrationStore = {
  listRegistrations(eventId: string): Promise<Registration[]>;
  findRegistration(eventId: string, userId: string): Promise<Registration | null>;
  createRegistration(input: RegistrationInput): Promise<Registration>;
  setRegistrationStatus(
    eventId: string,
    id: string,
    status: Extract<RegistrationStatus, "approved" | "rejected">,
  ): Promise<Registration | null>;
};

function activeStore(): RegistrationStore {
  const url = process.env.POSTGRES_URL?.trim();
  if (process.env.VERCEL && !url) {
    throw new Error(
      "POSTGRES_URL is required on Vercel. Registrations are not stored on the server disk.",
    );
  }
  return url ? postgresStore : fileStore;
}

export function listRegistrations(eventId: string) {
  return activeStore().listRegistrations(eventId);
}

export function findRegistration(eventId: string, userId: string) {
  return activeStore().findRegistration(eventId, userId);
}

export function createRegistration(input: RegistrationInput) {
  return activeStore().createRegistration(input);
}

export function setRegistrationStatus(
  eventId: string,
  id: string,
  status: Extract<RegistrationStatus, "approved" | "rejected">,
) {
  return activeStore().setRegistrationStatus(eventId, id, status);
}
