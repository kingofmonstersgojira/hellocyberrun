import { EventLanding } from "@/components/event-card";
import { getAuth0 } from "@/lib/auth0";
import { getActiveEvent } from "@/lib/event-store";
import { findRegistration } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const event = await getActiveEvent();
  const session = await getAuth0().getSession();
  const registration = session
    ? await findRegistration(event.id, session.user.sub)
    : null;
  const firstName =
    registration?.name ||
    session?.user.given_name ||
    session?.user.name?.split(/\s+/)[0] ||
    null;

  return (
    <main>
      <EventLanding
        event={event}
        registration={registration}
        loggedIn={Boolean(session)}
        firstName={
          firstName && !String(firstName).includes("@") ? String(firstName) : null
        }
      />
    </main>
  );
}
