import { RunTicket } from "@/components/run-ticket";
import type { CyberRunEvent } from "@/lib/event";
import type { Registration } from "@/lib/types";
import { loginHref, signupHref } from "@/lib/paths";

export function RegistrationState({
  event,
  registration,
  loggedIn,
  firstName,
  registerHref = "/register",
}: {
  event: CyberRunEvent;
  registration: Registration | null;
  loggedIn: boolean;
  firstName?: string | null;
  registerHref?: string;
}) {
  const hello = firstName?.trim() || registration?.name?.trim() || null;

  if (!loggedIn) {
    return (
      <div className="space-y-3">
        <a href={signupHref(registerHref)} className="register-button">
          Register for your spot
        </a>
        <p className="text-center text-sm text-white/55">
          Already joined?{" "}
          <a className="underline decoration-white/30 underline-offset-4" href={loginHref("/")}>
            Log in
          </a>
        </p>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="space-y-3">
        <p className="status-note">
          {hello ? `Welcome, ${hello}.` : "Welcome."} Finish your registration to
          request a spot.
        </p>
        <a href={registerHref} className="register-button">
          Finish registration
        </a>
      </div>
    );
  }

  if (registration.status === "pending") {
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium tracking-[0.14em] text-cyan-200/90 uppercase">
          Welcome back{hello ? `, ${hello}` : ""}
        </p>
        <p className="status-note">
          Thank you for your interest! Come back to this app any time — once
          you&apos;re approved, your Lace up! ticket and night-of details will
          show here.
        </p>
      </div>
    );
  }

  if (registration.status === "approved") {
    return <RunTicket event={event} registration={registration} />;
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium tracking-[0.14em] text-white/55 uppercase">
        Welcome back{hello ? `, ${hello}` : ""}
      </p>
      <p className="status-note">
        This registration was declined. Ping {event.hosts.map((h) => h.name).join(" or ")}{" "}
        if that looks wrong.
      </p>
    </div>
  );
}
