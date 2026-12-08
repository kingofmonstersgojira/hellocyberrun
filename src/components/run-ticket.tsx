import {
  formatEventDate,
  formatEventTimeRange,
} from "@/lib/format";
import type { CyberRunEvent } from "@/lib/event";
import type { Registration } from "@/lib/types";

export function RunTicket({
  event,
  registration,
}: {
  event: CyberRunEvent;
  registration: Registration;
}) {
  return (
    <article className="overflow-hidden rounded-[1.75rem] border border-white/15 bg-gradient-to-br from-white/[0.1] via-white/[0.03] to-cyan-300/10 shadow-[0_30px_80px_-40px_rgba(92,225,255,0.45)]">
      <div className="border-b border-dashed border-white/20 px-5 py-5 sm:px-6">
        <p className="text-xs font-semibold tracking-[0.2em] text-cyan-200 uppercase">
          {event.brand} · ticket
        </p>
        <h2 className="display mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Lace up!
        </h2>
        <p className="mt-2 text-white/70">
          You&apos;re in, {registration.name}. See you on the pavement.
        </p>
      </div>
      <dl className="grid gap-4 px-5 py-5 text-sm sm:grid-cols-2 sm:px-6">
        <div>
          <dt className="text-white/45">When</dt>
          <dd className="mt-1 font-medium text-white">
            {formatEventDate(event.startTime)}
          </dd>
          <dd className="text-white/70">
            {formatEventTimeRange(event.startTime, event.endTime)}
          </dd>
        </div>
        <div>
          <dt className="text-white/45">Distance</dt>
          <dd className="mt-1 font-medium text-white">{event.distance}</dd>
          <dd className="capitalize text-white/70">{event.dayPart} run</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-white/45">Meet</dt>
          <dd className="mt-1 text-lg font-medium text-white">
            {event.meetingPoint}
          </dd>
          <dd className="text-white/65">{event.meetingPointHint}</dd>
        </div>
        <div className="rounded-2xl border border-cyan-300/25 bg-cyan-300/10 p-4 sm:col-span-2">
          <dt className="text-xs font-semibold tracking-[0.16em] text-cyan-200 uppercase">
            Post-run hydration
          </dt>
          <dd className="display mt-2 text-2xl text-white">{event.drinksVenue}</dd>
          <dd className="mt-1 text-white/70">{event.drinksNote}</dd>
        </div>
      </dl>
    </article>
  );
}
