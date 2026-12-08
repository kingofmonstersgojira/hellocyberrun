import Link from "next/link";

export default function Forbidden() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-24 pb-16">
      <article className="rounded-[2rem] border border-white/10 bg-white/[0.03] px-6 py-10 sm:px-8">
        <h1 className="display text-3xl font-semibold tracking-tight text-white">
          Forbidden
        </h1>
        <p className="mt-3 text-white/65">
          The admin role is missing from your login. Ask Juliana or Amanda to grant
          you the Auth0 <code className="text-cyan-200">admin</code> role, then log
          out and back in.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm font-semibold text-cyan-200">
          Back to the event
        </Link>
      </article>
    </main>
  );
}
