import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type { SessionData } from "@auth0/nextjs-auth0/types";
import { getAuth0 } from "@/lib/auth0";
import { isAdmin } from "@/lib/roles";

export type AdminGate =
  | { ok: true; session: SessionData }
  | { ok: false; response: NextResponse };

export async function requireAdmin(request?: NextRequest): Promise<AdminGate> {
  const session = request
    ? await getAuth0().getSession(request)
    : await getAuth0().getSession();

  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (!isAdmin(session.user)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { ok: true, session };
}
