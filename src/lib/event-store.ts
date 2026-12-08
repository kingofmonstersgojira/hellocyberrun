import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import {
  DEFAULT_EVENT,
  isCyberRunEvent,
  type CyberRunEvent,
} from "@/lib/event";

const eventFile = path.join(process.cwd(), "data", "event.json");

function usePostgres(): boolean {
  return Boolean(process.env.POSTGRES_URL?.trim());
}

function postgresUrl(): string {
  const url = process.env.POSTGRES_URL?.trim();
  if (!url) {
    throw new Error("POSTGRES_URL is not set");
  }
  return url;
}

async function readFileEvent(): Promise<CyberRunEvent> {
  try {
    const raw = await readFile(eventFile, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (isCyberRunEvent(parsed)) return parsed;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return DEFAULT_EVENT;
    }
    throw error;
  }
  return DEFAULT_EVENT;
}

async function writeFileEvent(next: CyberRunEvent): Promise<void> {
  await mkdir(path.dirname(eventFile), { recursive: true });
  await writeFile(eventFile, `${JSON.stringify(next, null, 2)}\n`, "utf8");
}

async function ensurePostgresSchema(): Promise<void> {
  const sql = neon(postgresUrl());
  await sql`
    CREATE TABLE IF NOT EXISTS app_events (
      id text PRIMARY KEY,
      payload jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
}

async function readPostgresEvent(): Promise<CyberRunEvent> {
  if (!process.env.POSTGRES_URL?.trim()) return DEFAULT_EVENT;
  await ensurePostgresSchema();
  const sql = neon(postgresUrl());
  const rows = (await sql`
    SELECT payload FROM app_events WHERE id = ${DEFAULT_EVENT.id} LIMIT 1
  `) as Array<{ payload: unknown }>;
  const payload = rows[0]?.payload;
  if (isCyberRunEvent(payload)) return payload;
  return DEFAULT_EVENT;
}

async function writePostgresEvent(next: CyberRunEvent): Promise<void> {
  await ensurePostgresSchema();
  const sql = neon(postgresUrl());
  await sql`
    INSERT INTO app_events (id, payload, updated_at)
    VALUES (${next.id}, ${JSON.stringify(next)}::jsonb, ${new Date().toISOString()})
    ON CONFLICT (id) DO UPDATE
    SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at
  `;
}

export async function getActiveEvent(): Promise<CyberRunEvent> {
  return usePostgres() ? readPostgresEvent() : readFileEvent();
}

export async function saveActiveEvent(
  next: CyberRunEvent,
): Promise<CyberRunEvent> {
  if (usePostgres()) {
    await writePostgresEvent(next);
  } else {
    await writeFileEvent(next);
  }
  return next;
}
