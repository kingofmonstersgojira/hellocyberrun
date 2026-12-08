import Image from "next/image";
import { formatCalendar } from "@/lib/format";
import type { CyberRunEvent } from "@/lib/event";
import type { Registration } from "@/lib/types";
import { RegistrationState } from "@/components/registration-state";

export function EventLanding({
  event,
  registration,
  loggedIn,
  firstName,
}: {
  event: CyberRunEvent;
  registration: Registration | null;
  loggedIn: boolean;
  firstName?: string | null;
}) {
  const calendar = formatCalendar(event.startTime);
  const brandLines = event.brand.trim().split(/\s+/);

  return (
    <div className="pb-16">
      <section className="relative min-h-[100svh] overflow-hidden">
        <Image
          src="/hero.jpg"
          alt=""
          fill
          priority
          className="hero-media object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-[#07070a]" />
        <div className="relative mx-auto flex min-h-[100svh] w-full max-w-5xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20">
          <div className="rise max-w-2xl space-y-5">
            <p className="text-sm font-medium tracking-[0.22em] text-cyan-200 uppercase">
              {calendar.month} {calendar.day} · {event.dayPart} run
            </p>
            <h1 className="display text-[clamp(3rem,12vw,6.5rem)] leading-[0.92] font-semibold tracking-tight text-white">
              {brandLines.map((word) => (
                <span key={word} className="block">
                  {word}
                </span>
              ))}
            </h1>
            <p className="rise-delay max-w-md text-lg text-white/80 sm:text-xl">
              {event.blurb}
            </p>
            <div className="rise-delay-2 max-w-lg pt-2">
              <RegistrationState
                event={event}
                registration={registration}
                loggedIn={loggedIn}
                firstName={firstName}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 pt-10 pb-8 sm:px-6">
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.06] to-transparent p-6 sm:p-8">
          <p className="text-sm tracking-[0.18em] text-white/45 uppercase">
            Your hosts this run
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {event.hosts.map((host) => (
              <li key={host.email} className="space-y-1">
                <p className="display text-2xl text-white">{host.name}</p>
                <a
                  className="text-sm text-cyan-200 underline decoration-cyan-200/30 underline-offset-4"
                  href={`mailto:${host.email}`}
                >
                  {host.email}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
