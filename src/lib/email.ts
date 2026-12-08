import { getActiveEvent } from "@/lib/event-store";
import { formatEventDate, formatEventTimeRange } from "@/lib/format";
import type { CyberRunEvent } from "@/lib/event";
import type { Registration } from "@/lib/types";

export function buildApprovalEmailHtml(
  registration: Registration,
  event: CyberRunEvent,
): string {
  const when = formatEventDate(event.startTime);
  const time = formatEventTimeRange(event.startTime, event.endTime);
  const hosts = event.hosts.map((host) => host.name).join(" & ");

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#07070a;color:#f4f4f5;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#07070a;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:560px;background:#111118;border:1px solid rgba(255,255,255,0.12);border-radius:28px;overflow:hidden;">
            <tr>
              <td style="padding:28px 28px 12px;background:linear-gradient(135deg,#0b1c22,#1a0b1c);">
                <p style="margin:0;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#5ce1ff;">${event.brand}</p>
                <h1 style="margin:12px 0 0;font-size:40px;line-height:1;color:#ffffff;">Lace up!</h1>
                <p style="margin:12px 0 0;font-size:16px;color:rgba(255,255,255,0.75);">Hi ${registration.name}, you're on the list.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 28px;">
                <p style="margin:16px 0 0;font-size:15px;line-height:1.5;color:rgba(255,255,255,0.8);">
                  <strong style="color:#fff;">${when}</strong><br/>
                  ${time}<br/>
                  Meet at <strong style="color:#fff;">${event.meetingPoint}</strong><br/>
                  Distance: ${event.distance}
                </p>
                <p style="margin:18px 0 0;padding:16px;border-radius:18px;background:rgba(92,225,255,0.1);border:1px solid rgba(92,225,255,0.28);font-size:15px;color:rgba(255,255,255,0.85);">
                  <strong style="color:#5ce1ff;">Post-run hydration</strong><br/>
                  ${event.drinksVenue}<br/>
                  <span style="color:rgba(255,255,255,0.65);">${event.drinksNote}</span>
                </p>
                <p style="margin:18px 0 0;font-size:15px;color:rgba(255,255,255,0.75);">${event.blurb}</p>
                <p style="margin:18px 0 0;font-size:14px;color:rgba(255,255,255,0.55);">Log back into the site any time for your ticket.</p>
                <p style="margin:22px 0 0;font-size:14px;color:rgba(255,255,255,0.7);">— ${hosts}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Sends the approval / reminder email when Resend is configured.
 * From address = REMINDER_FROM_EMAIL (e.g. Hello Cyber Run <onboarding@resend.dev> while testing).
 */
export async function sendApprovalReminder(
  registration: Registration,
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.REMINDER_FROM_EMAIL?.trim();
  const event = await getActiveEvent();

  if (!apiKey || !from) {
    return {
      sent: false,
      reason:
        "Set RESEND_API_KEY and REMINDER_FROM_EMAIL (Resend) to send automatically.",
    };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [registration.email],
      subject: `Lace up! · ${event.title} · ${formatEventDate(event.startTime)}`,
      html: buildApprovalEmailHtml(registration, event),
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    return {
      sent: false,
      reason: detail.slice(0, 200) || "Resend rejected the send.",
    };
  }

  return { sent: true };
}
