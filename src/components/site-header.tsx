import Image from "next/image";
import Link from "next/link";
import type { User } from "@auth0/nextjs-auth0/types";
import { loginHref } from "@/lib/paths";
import { isAdmin } from "@/lib/roles";

export function SiteHeader({
  user,
  brand = "Hello Cyber Run",
}: {
  user: User | null;
  brand?: string;
}) {
  const admin = isAdmin(user);

  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/mark.jpg"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-full ring-1 ring-white/20"
            priority
          />
          <span className="display text-sm font-semibold tracking-[0.08em] text-white uppercase">
            {brand}
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-white/90">
          {admin ? (
            <Link href="/admin/registrations" className="font-medium hover:text-white">
              Admin
            </Link>
          ) : null}
          {user ? (
            <>
              <span className="hidden max-w-36 truncate text-white/55 sm:inline">
                {user.name ?? user.email}
              </span>
              <a href="/auth/logout" className="font-medium hover:text-white">
                Log out
              </a>
            </>
          ) : (
            <a href={loginHref("/")} className="font-medium hover:text-white">
              Log in
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
