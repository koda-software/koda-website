import "server-only";
import { createHash } from "node:crypto";
import { demoBooking } from "./config";
import { busyFromSchedule, type BusyInterval } from "./slots";

/**
 * Microsoft Graph for the demo calendar, app-only: the site's own Entra app
 * (not the Opero Teams extension's), with `Calendars.ReadWrite` granted in
 * Exchange for Konrad's and Damian's mailboxes only. The token never leaves
 * the server, and the site reads free/busy times, never subjects or attendees
 * of other meetings.
 */

const graphBase = "https://graph.microsoft.com/v1.0";
/** Outlook category on every meeting the widget creates; also how a visitor's earlier booking is found. */
export const demoCategory = "Demo kodasoft.pl";

export class GraphError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function credentials() {
  const tenantId = process.env.M365_TENANT_ID;
  const clientId = process.env.M365_CLIENT_ID;
  const clientSecret = process.env.M365_CLIENT_SECRET;
  return tenantId && clientId && clientSecret ? { tenantId, clientId, clientSecret } : null;
}

/** Whether the widget can run here: the app is configured and the booking is not switched off. */
export function demoBookingEnabled() {
  return Boolean(credentials()) && process.env.DEMO_BOOKING_DISABLED !== "1";
}

let token: { value: string; expiresAt: number } | null = null;

async function accessToken() {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const app = credentials();
  if (!app) throw new GraphError("The Microsoft 365 app is not configured.", 503);

  const response = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(app.tenantId)}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: app.clientId,
      client_secret: app.clientSecret,
      scope: "https://graph.microsoft.com/.default",
    }),
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string };
  if (!response.ok || !body.access_token) {
    throw new GraphError(`Token request failed: ${body.error ?? response.status}`, 502);
  }
  token = { value: body.access_token, expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000 };
  return token.value;
}

async function graph<T>(path: string, init: { method?: string; body?: unknown; headers?: Record<string, string> } = {}): Promise<T> {
  const response = await fetch(`${graphBase}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      Accept: "application/json",
      ...(init.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...init.headers,
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = (await response.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
    throw new GraphError(`Graph ${init.method ?? "GET"} ${path.split("?")[0]} failed: ${response.status} ${detail?.error?.code ?? ""}`.trim(), response.status);
  }
  return (await response.json()) as T;
}

const organizerPath = `/users/${encodeURIComponent(demoBooking.organizer)}`;

/** A Graph `dateTimeTimeZone` in UTC. */
function utc(instant: number) {
  return { dateTime: new Date(instant).toISOString().replace("Z", ""), timeZone: "UTC" };
}

let busyCache: { from: number; to: number; fetchedAt: number; busy: BusyInterval[] } | null = null;

/**
 * Busy intervals of every host between two instants. `fresh` skips the
 * one-minute cache, as the booking does right before it creates the meeting.
 */
export async function hostsBusy(from: number, to: number, { fresh = false } = {}): Promise<BusyInterval[]> {
  if (!fresh && busyCache && Date.now() - busyCache.fetchedAt < 60_000 && busyCache.from <= from && busyCache.to >= to) {
    return busyCache.busy;
  }
  const response = await graph<unknown>(`${organizerPath}/calendar/getSchedule`, {
    method: "POST",
    headers: { Prefer: 'outlook.timezone="UTC"' },
    body: { schedules: demoBooking.hosts, startTime: utc(from), endTime: utc(to), availabilityViewInterval: demoBooking.slotStepMinutes },
  });
  const busy = busyFromSchedule(response);
  if (!fresh) busyCache = { from, to, fetchedAt: Date.now(), busy };
  return busy;
}

type CalendarViewEvent = { isCancelled?: boolean; categories?: string[]; attendees?: { emailAddress?: { address?: string } }[] };

/** Whether this visitor already has a demo booked from now on. */
export async function hasUpcomingDemo(email: string, now: number) {
  const until = now + (demoBooking.horizonDays + 2) * 86_400_000;
  const query = new URLSearchParams({
    startDateTime: new Date(now).toISOString(),
    endDateTime: new Date(until).toISOString(),
    $select: "isCancelled,categories,attendees",
    $top: "250",
  });
  const result = await graph<{ value?: CalendarViewEvent[] }>(`${organizerPath}/calendarView?${query}`);
  const wanted = email.toLowerCase();
  return (result.value ?? []).some(
    (event) =>
      !event.isCancelled &&
      event.categories?.includes(demoCategory) &&
      event.attendees?.some((attendee) => attendee.emailAddress?.address?.toLowerCase() === wanted),
  );
}

export type DemoVisitor = { name: string; email: string; company: string; note: string };

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

const invitationText = {
  pl: {
    subject: (who: string) => `Demo Opero - ${who}`,
    intro: "Dziękujemy za umówienie demo Opero. Opowiedz nam, jak pracuje Twoja firma, a pokażemy, jak ten sposób pracy wygląda w Opero.",
    company: "Firma",
    note: "Twoja wiadomość",
    change: "Jeśli termin przestanie pasować, odrzuć zaproszenie albo zaproponuj nowy termin w swoim kalendarzu.",
  },
  en: {
    subject: (who: string) => `Opero demo - ${who}`,
    intro: "Thank you for booking an Opero demo. Tell us how your company works and we will show you what that looks like in Opero.",
    company: "Company",
    note: "Your note",
    change: "If the time stops working for you, decline the invitation or propose a new time from your calendar.",
  },
} as const;

/** The same visitor and start always give the same ID, so Graph creates the meeting once however often it is sent. */
function transactionId(visitor: DemoVisitor, start: number) {
  return createHash("sha256").update(`${visitor.email.toLowerCase()}|${start}`).digest("hex").slice(0, 36);
}

/**
 * Creates the meeting in the organizer's calendar with the other hosts and the
 * visitor invited and a Teams link; Exchange sends the invitations.
 */
export async function createDemoMeeting(visitor: DemoVisitor, start: number, locale: "pl" | "en") {
  const text = invitationText[locale];
  const end = start + demoBooking.meetingMinutes * 60_000;
  const lines = [
    `<p>${escapeHtml(text.intro)}</p>`,
    visitor.company ? `<p><strong>${text.company}:</strong> ${escapeHtml(visitor.company)}</p>` : "",
    visitor.note ? `<p><strong>${text.note}:</strong><br>${escapeHtml(visitor.note).replaceAll("\n", "<br>")}</p>` : "",
    `<p>${escapeHtml(text.change)}</p>`,
  ];

  const event = await graph<{ id: string; webLink?: string; onlineMeeting?: { joinUrl?: string } | null }>(`${organizerPath}/events`, {
    method: "POST",
    body: {
      subject: text.subject(visitor.company || visitor.name),
      body: { contentType: "HTML", content: lines.filter(Boolean).join("") },
      start: utc(start),
      end: utc(end),
      attendees: [
        ...demoBooking.hosts
          .filter((host) => host !== demoBooking.organizer)
          .map((address) => ({ emailAddress: { address }, type: "required" })),
        { emailAddress: { address: visitor.email, name: visitor.name }, type: "required" },
      ],
      isOnlineMeeting: true,
      onlineMeetingProvider: "teamsForBusiness",
      allowNewTimeProposals: true,
      responseRequested: true,
      categories: [demoCategory],
      transactionId: transactionId(visitor, start),
    },
  });
  return { id: event.id, webLink: event.webLink ?? "", joinUrl: event.onlineMeeting?.joinUrl ?? "" };
}
