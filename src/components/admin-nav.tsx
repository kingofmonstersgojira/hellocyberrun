import Link from "next/link";

const LINKS = [
  { href: "/admin/event", label: "Event information" },
  { href: "/admin/registrations", label: "User registration" },
  { href: "/admin/events/new", label: "Create new event" },
  { href: "/admin/email-preview", label: "Email preview" },
] as const;

export function AdminNav({ current }: { current: string }) {
  return (
    <nav className="mb-10 flex flex-wrap gap-2">
      {LINKS.map((link) => {
        const active = current === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={
              active
                ? "rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950"
                : "rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/75 hover:text-white"
            }
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
