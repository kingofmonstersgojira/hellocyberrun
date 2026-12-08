import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  isRunnerType,
  type Registration,
  type RegistrationStatus,
  type RunnerType,
} from "@/lib/types";

const registrationsFile = path.join(process.cwd(), "data", "registrations.json");

let chain: Promise<unknown> = Promise.resolve();

function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(task, task);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function isRegistration(value: unknown): value is Registration {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.eventId === "string" &&
    typeof record.userId === "string" &&
    typeof record.name === "string" &&
    typeof record.email === "string" &&
    typeof record.company === "string" &&
    isRunnerType(record.runnerType) &&
    (record.status === "pending" ||
      record.status === "approved" ||
      record.status === "rejected") &&
    typeof record.createdAt === "string"
  );
}

async function readAll(): Promise<Registration[]> {
  try {
    const raw = await readFile(registrationsFile, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Registration store is not a list");
    }
    return parsed.filter(isRegistration);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return [];
    }
    throw error;
  }
}

async function writeAll(registrations: Registration[]) {
  await mkdir(path.dirname(registrationsFile), { recursive: true });
  await writeFile(
    registrationsFile,
    `${JSON.stringify(registrations, null, 2)}\n`,
    "utf8",
  );
}

export function addRegistration(
  registrations: Registration[],
  input: {
    eventId: string;
    userId: string;
    name: string;
    email: string;
    company: string;
    runnerType: RunnerType;
    id?: string;
    createdAt?: string;
  },
): Registration {
  const existing = registrations.find(
    (registration) =>
      registration.eventId === input.eventId && registration.userId === input.userId,
  );
  if (existing) return existing;

  const registration: Registration = {
    id: input.id ?? randomUUID(),
    eventId: input.eventId,
    userId: input.userId,
    name: input.name,
    email: input.email,
    company: input.company,
    runnerType: input.runnerType,
    status: "pending",
    createdAt: input.createdAt ?? new Date().toISOString(),
  };
  registrations.push(registration);
  return registration;
}

async function listRegistrations(eventId: string): Promise<Registration[]> {
  const registrations = await readAll();
  return registrations.filter((registration) => registration.eventId === eventId);
}

async function findRegistration(
  eventId: string,
  userId: string,
): Promise<Registration | null> {
  const registrations = await listRegistrations(eventId);
  return registrations.find((registration) => registration.userId === userId) ?? null;
}

async function createRegistration(input: {
  eventId: string;
  userId: string;
  name: string;
  email: string;
  company: string;
  runnerType: RunnerType;
}): Promise<Registration> {
  return exclusive(async () => {
    const registrations = await readAll();
    const before = registrations.length;
    const registration = addRegistration(registrations, input);
    if (registrations.length !== before) {
      await writeAll(registrations);
    }
    return registration;
  });
}

async function setRegistrationStatus(
  eventId: string,
  id: string,
  status: Extract<RegistrationStatus, "approved" | "rejected">,
): Promise<Registration | null> {
  return exclusive(async () => {
    const registrations = await readAll();
    const registration = registrations.find(
      (item) => item.id === id && item.eventId === eventId,
    );
    if (!registration) return null;
    registration.status = status;
    await writeAll(registrations);
    return registration;
  });
}

export const fileStore = {
  listRegistrations,
  findRegistration,
  createRegistration,
  setRegistrationStatus,
};
