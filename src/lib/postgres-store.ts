import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { isRunnerType, type Registration, type RegistrationStatus, type RunnerType } from "@/lib/types";

type Sql = ReturnType<typeof neon>;

type RegistrationRow = {
  id: string;
  event_id: string;
  user_id: string;
  name: string;
  email: string;
  company: string;
  runner_type: string;
  status: string;
  created_at: string | Date;
};

let sqlClient: Sql | undefined;
let schemaReady: Promise<void> | undefined;

function databaseUrl(): string {
  const url = process.env.POSTGRES_URL?.trim();
  if (!url) {
    throw new Error("POSTGRES_URL is not set");
  }
  return url;
}

function sql(): Sql {
  sqlClient ??= neon(databaseUrl());
  return sqlClient;
}

function ensureSchema(): Promise<void> {
  schemaReady ??= sql()`
    CREATE TABLE IF NOT EXISTS registrations (
      id text PRIMARY KEY,
      event_id text NOT NULL,
      user_id text NOT NULL,
      name text NOT NULL,
      email text NOT NULL,
      company text NOT NULL,
      runner_type text NOT NULL,
      status text NOT NULL,
      created_at timestamptz NOT NULL,
      UNIQUE (event_id, user_id)
    )
  `
    .then(() => undefined)
    .catch((error: unknown) => {
      schemaReady = undefined;
      throw error;
    });
  return schemaReady;
}

async function rowsOf(query: Promise<unknown>): Promise<RegistrationRow[]> {
  const result = await query;
  if (!Array.isArray(result)) {
    throw new Error("Unexpected database result");
  }
  return result as RegistrationRow[];
}

function toRegistration(row: RegistrationRow): Registration {
  if (!isRunnerType(row.runner_type)) {
    throw new Error("Registration store has an invalid runner type");
  }
  if (
    row.status !== "pending" &&
    row.status !== "approved" &&
    row.status !== "rejected"
  ) {
    throw new Error("Registration store has an invalid status");
  }
  const createdAt =
    row.created_at instanceof Date
      ? row.created_at.toISOString()
      : new Date(row.created_at).toISOString();
  if (Number.isNaN(Date.parse(createdAt))) {
    throw new Error("Registration store has an invalid created_at");
  }
  return {
    id: row.id,
    eventId: row.event_id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    company: row.company,
    runnerType: row.runner_type,
    status: row.status,
    createdAt,
  };
}

async function listRegistrations(eventId: string): Promise<Registration[]> {
  await ensureSchema();
  const rows = await rowsOf(sql()`
    SELECT id, event_id, user_id, name, email, company, runner_type, status, created_at
    FROM registrations
    WHERE event_id = ${eventId}
  `);
  return rows.map((row) => toRegistration(row));
}

async function findRegistration(
  eventId: string,
  userId: string,
): Promise<Registration | null> {
  await ensureSchema();
  const rows = await rowsOf(sql()`
    SELECT id, event_id, user_id, name, email, company, runner_type, status, created_at
    FROM registrations
    WHERE event_id = ${eventId} AND user_id = ${userId}
    LIMIT 1
  `);
  const row = rows[0];
  return row ? toRegistration(row) : null;
}

async function createRegistration(input: {
  eventId: string;
  userId: string;
  name: string;
  email: string;
  company: string;
  runnerType: RunnerType;
}): Promise<Registration> {
  await ensureSchema();
  const inserted = await rowsOf(sql()`
    INSERT INTO registrations (
      id, event_id, user_id, name, email, company, runner_type, status, created_at
    )
    VALUES (
      ${randomUUID()},
      ${input.eventId},
      ${input.userId},
      ${input.name},
      ${input.email},
      ${input.company},
      ${input.runnerType},
      'pending',
      ${new Date().toISOString()}
    )
    ON CONFLICT (event_id, user_id) DO NOTHING
    RETURNING id, event_id, user_id, name, email, company, runner_type, status, created_at
  `);
  const row = inserted[0];
  if (row) return toRegistration(row);

  const existing = await findRegistration(input.eventId, input.userId);
  if (!existing) {
    throw new Error("Registration could not be saved");
  }
  return existing;
}

async function setRegistrationStatus(
  eventId: string,
  id: string,
  status: Extract<RegistrationStatus, "approved" | "rejected">,
): Promise<Registration | null> {
  await ensureSchema();
  const rows = await rowsOf(sql()`
    UPDATE registrations
    SET status = ${status}
    WHERE id = ${id} AND event_id = ${eventId}
    RETURNING id, event_id, user_id, name, email, company, runner_type, status, created_at
  `);
  const row = rows[0];
  return row ? toRegistration(row) : null;
}

export const postgresStore = {
  listRegistrations,
  findRegistration,
  createRegistration,
  setRegistrationStatus,
};
