const TIME_ZONE = "Asia/Singapore";

export function formatEventDate(iso: string): string {
  return new Intl.DateTimeFormat("en-SG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

export function formatEventTimeRange(startIso: string, endIso: string): string {
  const time = new Intl.DateTimeFormat("en-SG", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  });
  return `${time.format(new Date(startIso))} – ${time.format(new Date(endIso))} SGT`;
}

export function formatCalendar(iso: string): { month: string; day: string } {
  const date = new Date(iso);
  return {
    month: new Intl.DateTimeFormat("en-SG", {
      month: "short",
      timeZone: TIME_ZONE,
    }).format(date),
    day: new Intl.DateTimeFormat("en-SG", {
      day: "numeric",
      timeZone: TIME_ZONE,
    }).format(date),
  };
}

export function formatTimestamp(iso: string): string {
  return new Intl.DateTimeFormat("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}
