import type { Metadata } from "next";
import { forbidden, redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { getActiveEvent } from "@/lib/event-store";
import { singaporeDateParts } from "@/lib/event";
import { loginHref } from "@/lib/paths";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Event information",
};

const fieldClass =
  "h-12 w-full rounded-2xl border border-white/15 bg-black/40 px-4 text-base text-white outline-none ring-cyan-300/50 focus:ring-2";

export default async function AdminEventPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    if (gate.response.status === 403) forbidden();
    redirect(loginHref("/admin/event"));
  }

  const { saved } = await searchParams;
  const event = await getActiveEvent();
  const start = singaporeDateParts(event.startTime);
  const end = singaporeDateParts(event.endTime);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-24 pb-16 sm:px-6">
      <AdminNav current="/admin/event" />
      <div className="mb-8">
        <p className="text-sm tracking-[0.16em] text-white/45 uppercase">Admin</p>
        <h1 className="display mt-2 text-4xl font-semibold tracking-tight text-white">
          Event information
        </h1>
        <p className="mt-3 text-white/60">
          Time, meet point, and hydration spot. Hydration stays hidden from
          participants until you approve them.
        </p>
        {saved ? (
          <p className="mt-4 rounded-2xl border border-cyan-300/30 bg-cyan-300/10 px-4 py-3 text-sm text-cyan-100">
            Event saved. Public pages will show the new details.
          </p>
        ) : null}
      </div>

      <form action="/api/admin/event" method="post" className="space-y-5">
        <label className="block space-y-2 text-sm font-medium text-white">
          Title
          <input name="title" required defaultValue={event.title} className={fieldClass} />
        </label>
        <label className="block space-y-2 text-sm font-medium text-white">
          Blurb
          <input name="blurb" required defaultValue={event.blurb} className={fieldClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block space-y-2 text-sm font-medium text-white">
            Date
            <input name="date" type="date" required defaultValue={start.date} className={fieldClass} />
          </label>
          <label className="block space-y-2 text-sm font-medium text-white">
            Start
            <input
              name="startTime"
              type="time"
              required
              defaultValue={start.time}
              className={fieldClass}
            />
          </label>
          <label className="block space-y-2 text-sm font-medium text-white">
            End
            <input
              name="endTime"
              type="time"
              required
              defaultValue={end.time}
              className={fieldClass}
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2 text-sm font-medium text-white">
            Distance
            <input
              name="distance"
              required
              defaultValue={event.distance}
              className={fieldClass}
            />
          </label>
          <label className="block space-y-2 text-sm font-medium text-white">
            Day part
            <select name="dayPart" defaultValue={event.dayPart} className={fieldClass}>
              <option value="evening" className="bg-zinc-950">
                Evening
              </option>
              <option value="morning" className="bg-zinc-950">
                Morning
              </option>
            </select>
          </label>
        </div>
        <label className="block space-y-2 text-sm font-medium text-white">
          Meeting location
          <input
            name="meetingPoint"
            required
            defaultValue={event.meetingPoint}
            className={fieldClass}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-white">
          Meeting hint
          <input
            name="meetingPointHint"
            required
            defaultValue={event.meetingPointHint}
            className={fieldClass}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-white">
          Hydration point (revealed after approval)
          <input
            name="drinksVenue"
            required
            defaultValue={event.drinksVenue}
            className={fieldClass}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-white">
          Hydration note
          <input
            name="drinksNote"
            required
            defaultValue={event.drinksNote}
            className={fieldClass}
          />
        </label>
        <button type="submit" className="register-button !w-auto px-8">
          Save event
        </button>
      </form>
    </main>
  );
}
