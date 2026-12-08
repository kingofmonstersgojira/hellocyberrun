export type Host = {
  name: string;
  email: string;
};

export type CyberRunEvent = {
  id: string;
  brand: string;
  title: string;
  distance: string;
  /** Evening runs are the default; morning stays possible later. */
  dayPart: "evening" | "morning";
  startTime: string;
  endTime: string;
  meetingPoint: string;
  meetingPointHint: string;
  blurb: string;
  hosts: Host[];
  /** Shown only after approval. */
  drinksVenue: string;
  drinksNote: string;
  /** Future: archive past runs without deleting registrations. */
  status: "draft" | "open" | "closed";
};

/**
 * Seed / fallback event. Live edits from Admin overwrite this via the event store.
 * Keep `id` stable unless you want a fresh registration list.
 */
export const DEFAULT_EVENT: CyberRunEvent = {
  id: "hello-cyber-run-2026-12-17",
  brand: "Hello Cyber Run",
  title: "Hello Cyber Run",
  distance: "5 km",
  dayPart: "evening",
  startTime: "2026-12-17T18:30:00+08:00",
  endTime: "2026-12-17T20:30:00+08:00",
  meetingPoint: "UOB Plaza · Fat Bird",
  meetingPointHint: "Quick warm up before we roll",
  blurb: "Come for the run, stay for the drinks.",
  hosts: [
    { name: "Amanda", email: "amanda.lau@okta.com" },
    { name: "Juliana", email: "juliana.gozali@okta.com" },
  ],
  drinksVenue: "TBA",
  drinksNote:
    "Cold Crisp Beer or Electrolytes? Raise that glass and live your best life.",
  status: "open",
};

/** @deprecated Prefer getActiveEvent() — kept for static metadata fallbacks. */
export const event = DEFAULT_EVENT;

export function isCyberRunEvent(value: unknown): value is CyberRunEvent {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.brand === "string" &&
    typeof record.title === "string" &&
    typeof record.distance === "string" &&
    (record.dayPart === "evening" || record.dayPart === "morning") &&
    typeof record.startTime === "string" &&
    typeof record.endTime === "string" &&
    typeof record.meetingPoint === "string" &&
    typeof record.meetingPointHint === "string" &&
    typeof record.blurb === "string" &&
    Array.isArray(record.hosts) &&
    typeof record.drinksVenue === "string" &&
    typeof record.drinksNote === "string" &&
    (record.status === "draft" ||
      record.status === "open" ||
      record.status === "closed")
  );
}

export function singaporeDateParts(iso: string): { date: string; time: string } {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Singapore",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Singapore",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
  return { date, time };
}

export function toSingaporeIso(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return null;
  }
  const iso = `${date}T${time}:00+08:00`;
  if (Number.isNaN(Date.parse(iso))) return null;
  return iso;
}
