import type { Metadata } from "next";
import { forbidden, redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { loginHref } from "@/lib/paths";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create new event",
};

export default async function AdminNewEventPage() {
  const gate = await requireAdmin();
  if (!gate.ok) {
    if (gate.response.status === 403) forbidden();
    redirect(loginHref("/admin/events/new"));
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-24 pb-16 sm:px-6">
      <AdminNav current="/admin/events/new" />
      <p className="text-sm tracking-[0.16em] text-white/45 uppercase">Soon</p>
      <h1 className="display mt-2 text-4xl font-semibold tracking-tight text-white">
        Create new event
      </h1>
      <div className="mt-6 space-y-4 rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6 text-white/70">
        <p>
          v1 runs one live event. Next we&apos;ll let you spin up another run,
          cold plunge, or social without a redeploy.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>Clone date, meet point, hydration spot, and hosts</li>
          <li>Open / close registration per event</li>
          <li>Participants see “next up” when they log in</li>
          <li>Later: attendance history + regulars points (“evolved” runners)</li>
        </ul>
        <p className="text-sm text-white/50">
          For now, edit the current night under Event information.
        </p>
      </div>
    </main>
  );
}
