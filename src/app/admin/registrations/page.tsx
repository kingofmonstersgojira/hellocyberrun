import type { Metadata } from "next";
import { forbidden, redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { getActiveEvent } from "@/lib/event-store";
import { formatEventDate, formatTimestamp } from "@/lib/format";
import { loginHref } from "@/lib/paths";
import { listRegistrations } from "@/lib/store";
import type { Registration } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Registrations",
};

export default async function AdminRegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ mail?: string }>;
}) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    if (gate.response.status === 403) forbidden();
    redirect(loginHref("/admin/registrations"));
  }

  const { mail } = await searchParams;
  const event = await getActiveEvent();
  const registrations = await listRegistrations(event.id);
  const pending = registrations
    .filter((registration) => registration.status === "pending")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const decided = registrations
    .filter((registration) => registration.status !== "pending")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const approvedEmails = decided
    .filter((registration) => registration.status === "approved")
    .map((registration) => registration.email)
    .join(", ");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-24 pb-16 sm:px-6">
      <AdminNav current="/admin/registrations" />
      <div className="mb-8">
        <p className="text-sm tracking-[0.16em] text-white/45 uppercase">
          {event.title}
        </p>
        <h1 className="display mt-2 text-4xl font-semibold tracking-tight text-white">
          User registration
        </h1>
        <p className="mt-3 text-white/60">
          {formatEventDate(event.startTime)} · who signed up for this run. Past
          events and “regular” points land later.
        </p>
        {mail === "sent" ? (
          <p className="mt-4 rounded-2xl border border-cyan-300/30 bg-cyan-300/10 px-4 py-3 text-sm text-cyan-100">
            Lace up! email sent via Resend.
          </p>
        ) : null}
        {mail === "skipped" ? (
          <p className="mt-4 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
            Approved, but email was not sent. Add RESEND_API_KEY +
            REMINDER_FROM_EMAIL, or copy emails below. Preview the template under
            Email preview.
          </p>
        ) : null}
      </div>

      {approvedEmails ? (
        <div className="mb-10 rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
          <p className="text-xs tracking-[0.16em] text-white/45 uppercase">
            Approved emails
          </p>
          <p className="mt-2 break-all text-sm text-white/80">{approvedEmails}</p>
        </div>
      ) : null}

      <RegistrationSection title="Pending" registrations={pending} empty="No one is waiting." />
      <RegistrationSection
        title="Decided"
        registrations={decided}
        empty="No decisions yet."
      />
    </main>
  );
}

function RegistrationSection({
  title,
  registrations,
  empty,
}: {
  title: string;
  registrations: Registration[];
  empty: string;
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-sm font-semibold tracking-[0.14em] text-white/45 uppercase">
        {title}
      </h2>
      {registrations.length === 0 ? (
        <p className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] px-6 py-8 text-white/50">
          {empty}
        </p>
      ) : (
        <ul className="space-y-3">
          {registrations.map((registration) => (
            <li
              key={registration.id}
              className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] px-6 py-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-white">
                    {registration.name}
                  </p>
                  <p className="text-sm text-white/50">{registration.email}</p>
                </div>
                <p className="text-sm font-medium text-white/70 capitalize">
                  {registration.status}
                </p>
              </div>
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-white/45">Company</dt>
                  <dd className="font-medium text-white">{registration.company}</dd>
                </div>
                <div>
                  <dt className="text-white/45">Pace</dt>
                  <dd className="font-medium text-white">{registration.runnerType}</dd>
                </div>
                <div>
                  <dt className="text-white/45">Submitted</dt>
                  <dd className="font-medium text-white">
                    {formatTimestamp(registration.createdAt)}
                  </dd>
                </div>
              </dl>
              {registration.status === "pending" ? (
                <div className="mt-5 flex gap-3">
                  <DecisionForm id={registration.id} status="approved" label="Approve" />
                  <DecisionForm id={registration.id} status="rejected" label="Reject" />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DecisionForm({
  id,
  status,
  label,
}: {
  id: string;
  status: "approved" | "rejected";
  label: string;
}) {
  const primary = status === "approved";
  return (
    <form action={`/api/admin/registrations/${id}`} method="post">
      <input type="hidden" name="status" value={status} />
      <button
        type="submit"
        className={
          primary
            ? "h-10 rounded-full bg-white px-5 text-sm font-semibold text-zinc-950"
            : "ghost-button !h-10 !w-auto px-5 text-sm"
        }
      >
        {label}
      </button>
    </form>
  );
}
