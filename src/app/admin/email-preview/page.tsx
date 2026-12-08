import type { Metadata } from "next";
import { forbidden, redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { buildApprovalEmailHtml } from "@/lib/email";
import { getActiveEvent } from "@/lib/event-store";
import { loginHref } from "@/lib/paths";
import type { Registration } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Email preview",
};

const sample: Registration = {
  id: "preview",
  eventId: "preview",
  userId: "preview",
  name: "Alex",
  email: "alex@example.com",
  company: "Example Co",
  runnerType: "Steady",
  status: "approved",
  createdAt: new Date().toISOString(),
};

export default async function AdminEmailPreviewPage() {
  const gate = await requireAdmin();
  if (!gate.ok) {
    if (gate.response.status === 403) forbidden();
    redirect(loginHref("/admin/email-preview"));
  }

  const event = await getActiveEvent();
  const html = buildApprovalEmailHtml(sample, event);
  const from =
    process.env.REMINDER_FROM_EMAIL?.trim() ||
    "Not set — add REMINDER_FROM_EMAIL (Resend)";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-24 pb-16 sm:px-6">
      <AdminNav current="/admin/email-preview" />
      <p className="text-sm tracking-[0.16em] text-white/45 uppercase">Admin</p>
      <h1 className="display mt-2 text-4xl font-semibold tracking-tight text-white">
        Email preview
      </h1>
      <p className="mt-3 text-white/60">
        This is the Lace up! mail participants get when you Approve. It is sent
        through <strong className="text-white">Resend</strong> from{" "}
        <code className="text-cyan-200">{from}</code>. Until those env vars are
        set, Approve still works and you can copy emails by hand.
      </p>
      <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-white/10 bg-black">
        <iframe
          title="Approval email preview"
          className="h-[720px] w-full bg-black"
          srcDoc={html}
        />
      </div>
    </main>
  );
}
