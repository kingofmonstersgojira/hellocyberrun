import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getActiveEvent, saveActiveEvent } from "@/lib/event-store";
import { toSingaporeIso, type CyberRunEvent } from "@/lib/event";

function cleanText(value: FormDataEntryValue | null, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim().replace(/\s+/g, " ");
  if (text.length < 1 || text.length > max) return null;
  return text;
}

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const current = await getActiveEvent();
  const form = await request.formData();

  const title = cleanText(form.get("title"), 80);
  const distance = cleanText(form.get("distance"), 40);
  const meetingPoint = cleanText(form.get("meetingPoint"), 120);
  const meetingPointHint = cleanText(form.get("meetingPointHint"), 200);
  const blurb = cleanText(form.get("blurb"), 240);
  const drinksVenue = cleanText(form.get("drinksVenue"), 120);
  const drinksNote = cleanText(form.get("drinksNote"), 280);
  const dayPart = form.get("dayPart");
  const date = cleanText(form.get("date"), 10);
  const startClock = cleanText(form.get("startTime"), 5);
  const endClock = cleanText(form.get("endTime"), 5);

  if (
    !title ||
    !distance ||
    !meetingPoint ||
    !meetingPointHint ||
    !blurb ||
    !drinksVenue ||
    !drinksNote ||
    !date ||
    !startClock ||
    !endClock ||
    (dayPart !== "evening" && dayPart !== "morning")
  ) {
    return NextResponse.json({ error: "Invalid event fields" }, { status: 400 });
  }

  const startTime = toSingaporeIso(date, startClock);
  const endTime = toSingaporeIso(date, endClock);
  if (!startTime || !endTime) {
    return NextResponse.json({ error: "Invalid date or time" }, { status: 400 });
  }

  const next: CyberRunEvent = {
    ...current,
    title,
    brand: title,
    distance,
    dayPart,
    startTime,
    endTime,
    meetingPoint,
    meetingPointHint,
    blurb,
    drinksVenue,
    drinksNote,
  };

  await saveActiveEvent(next);
  revalidatePath("/");
  revalidatePath("/register");
  revalidatePath("/admin/event");
  revalidatePath("/admin/registrations");
  revalidatePath("/admin/email-preview");
  redirect("/admin/event?saved=1");
}
