import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getActiveEvent } from "@/lib/event-store";
import { setRegistrationStatus } from "@/lib/store";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return gate.response;
  }

  const { id } = await context.params;
  const form = await request.formData();
  const status = form.get("status");
  if (status !== "approved" && status !== "rejected") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const event = await getActiveEvent();
  const updated = await setRegistrationStatus(event.id, id, status);
  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidatePath("/admin");
  revalidatePath("/admin/registrations");
  revalidatePath("/");
  revalidatePath("/register");
  redirect("/admin/registrations");
}
