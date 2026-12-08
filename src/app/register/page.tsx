import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuth0 } from "@/lib/auth0";
import { getActiveEvent } from "@/lib/event-store";
import { findRegistration } from "@/lib/store";
import { PACE_OPTIONS } from "@/lib/types";
import { loginHref } from "@/lib/paths";
import { RegistrationState } from "@/components/registration-state";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Register",
};

const ERRORS: Record<string, string> = {
  name: "First name is required.",
  company: "Company is required.",
  type: "Choose a pace.",
  profile: "Your login did not include an email.",
};

function suggestedFirstName(user: {
  given_name?: string;
  name?: string;
  email?: string;
}): string {
  const given = user.given_name?.trim();
  if (given) return given;
  const full = user.name?.trim();
  if (!full || full.includes("@") || full === user.email?.trim()) return "";
  return full.split(/\s+/)[0] ?? "";
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getAuth0().getSession();
  if (!session) {
    redirect(loginHref("/register"));
  }

  const event = await getActiveEvent();
  const registration = await findRegistration(event.id, session.user.sub);
  const { error } = await searchParams;
  const errorMessage = error ? ERRORS[error] : undefined;
  const firstNameDefault = suggestedFirstName(session.user);

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-24 pb-16 sm:px-6">
      <article className="rounded-[2rem] border border-white/10 bg-white/[0.03] px-6 py-8 sm:px-8">
        <p className="text-sm tracking-[0.16em] text-white/45 uppercase">
          {event.title}
        </p>
        <h1 className="display mt-2 text-4xl font-semibold tracking-tight text-white">
          Register
        </h1>
        <p className="mt-3 text-white/65">{session.user.email}</p>
        {registration ? (
          <div className="mt-8">
            <RegistrationState
              event={event}
              registration={registration}
              loggedIn
              registerHref="/register"
            />
          </div>
        ) : (
          <form action="/api/registrations" method="post" className="mt-8 space-y-5">
            {errorMessage ? (
              <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white">
                {errorMessage}
              </p>
            ) : null}
            <label className="block space-y-2 text-sm font-medium text-white">
              First name
              <input
                name="firstName"
                required
                maxLength={80}
                autoComplete="given-name"
                defaultValue={firstNameDefault}
                className="h-12 w-full rounded-2xl border border-white/15 bg-black/40 px-4 text-base font-normal text-white outline-none ring-cyan-300/50 focus:ring-2"
              />
            </label>
            <label className="block space-y-2 text-sm font-medium text-white">
              Company
              <input
                name="company"
                required
                maxLength={120}
                autoComplete="organization"
                className="h-12 w-full rounded-2xl border border-white/15 bg-black/40 px-4 text-base font-normal text-white outline-none ring-cyan-300/50 focus:ring-2"
              />
            </label>
            <label className="block space-y-2 text-sm font-medium text-white">
              Pace
              <select
                name="runnerType"
                required
                defaultValue=""
                className="h-12 w-full rounded-2xl border border-white/15 bg-black/40 px-4 text-base font-normal text-white outline-none ring-cyan-300/50 focus:ring-2"
              >
                <option value="" disabled>
                  Select a pace
                </option>
                {PACE_OPTIONS.map((type) => (
                  <option key={type} value={type} className="bg-zinc-950">
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="register-button">
              Submit registration
            </button>
          </form>
        )}
      </article>
    </main>
  );
}
