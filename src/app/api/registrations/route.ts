import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuth0 } from "@/lib/auth0";
import { getActiveEvent } from "@/lib/event-store";
import { cleanCompany, cleanFirstName, createRegistration } from "@/lib/store";
import { isRunnerType } from "@/lib/types";

export async function POST(request: Request) {
  const session = await getAuth0().getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const email = session.user.email?.trim();
  if (!session.user.sub || !email) {
    redirect("/register?error=profile");
  }

  const form = await request.formData();
  const name = cleanFirstName(form.get("firstName"));
  const company = cleanCompany(form.get("company"));
  const runnerType = form.get("runnerType");
  if (!name) {
    redirect("/register?error=name");
  }
  if (!company) {
    redirect("/register?error=company");
  }
  if (!isRunnerType(runnerType)) {
    redirect("/register?error=type");
  }

  const event = await getActiveEvent();
  await createRegistration({
    eventId: event.id,
    userId: session.user.sub,
    name,
    email,
    company,
    runnerType,
  });

  revalidatePath("/");
  revalidatePath("/register");
  revalidatePath("/admin/registrations");
  redirect("/register");
}
