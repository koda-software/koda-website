import "server-only";
import { Resend } from "resend";
import type { DemoVisitor } from "./graph";

/** Where the contact form writes too. */
const INBOX = "kontakt@kodasoft.pl";

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/**
 * A copy of every booking to our inbox through Resend, independent of
 * Microsoft 365: if Exchange ever stops delivering the invitation, or creating
 * the meeting fails, we still have the visitor and can write to them.
 * Best effort; a failure here never fails the booking.
 */
export async function notifyInbox(
  visitor: DemoVisitor,
  start: number,
  locale: string,
  outcome: { ok: true; webLink: string } | { ok: false; reason: string },
) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) return;

  const when = new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", dateStyle: "full", timeStyle: "short" }).format(start);
  const who = visitor.company ? `${visitor.name} (${visitor.company})` : visitor.name;
  const subject = outcome.ok ? `Demo booked: ${who}, ${when}` : `Demo booking FAILED: ${who}, ${when}`;
  const rows: [string, string][] = [
    ["When (Warsaw)", when],
    ["Name", visitor.name],
    ["Email", visitor.email],
    ["Company", visitor.company],
    ["Locale", locale],
    outcome.ok ? ["Outlook", outcome.webLink] : ["Error", outcome.reason],
  ];
  const text = [
    outcome.ok
      ? "The meeting is in Konrad's and Damian's calendars; the visitor got the Teams invitation."
      : "The meeting was NOT created. Write to the visitor and book it by hand.",
    "",
    ...rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`),
    "",
    visitor.note,
  ].join("\n");
  const html = `<div style="font-family: Arial, sans-serif; line-height: 1.55; color: #111827;">
    <p>${escapeHtml(text.split("\n")[0])}</p>
    ${rows
      .filter(([, value]) => value)
      .map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`)
      .join("")}
    ${visitor.note ? `<p style="white-space: pre-line;">${escapeHtml(visitor.note)}</p>` : ""}
  </div>`;

  try {
    await new Resend(apiKey).emails.send({ from, to: INBOX, replyTo: visitor.email, subject, text, html });
  } catch {
    // The booking itself already succeeded or failed on its own terms.
  }
}
