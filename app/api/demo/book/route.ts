import { createDemoMeeting, demoBookingEnabled, GraphError, hasUpcomingDemo, hostsBusy, type DemoVisitor } from "@/lib/demo-booking/graph";
import { notifyInbox } from "@/lib/demo-booking/notify";
import { isFreeSlot } from "@/lib/demo-booking/slots";
import { guardRequest } from "@/lib/tools/counterparty-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type BookPayload = {
  start?: unknown;
  name?: unknown;
  email?: unknown;
  company?: unknown;
  note?: unknown;
  locale?: unknown;
  /** Honeypot: a field people never see. */
  website?: unknown;
  /** Milliseconds between the form opening and the submit, measured in the browser. */
  elapsedMs?: unknown;
};

const noStore = { "Cache-Control": "no-store" };

function clean(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status, headers: noStore });
}

/**
 * Books a demo: checks the time is still free in every host's Outlook,
 * creates the Teams meeting in the organizer's calendar with the other hosts
 * and the visitor invited, and sends a copy to our inbox.
 */
export async function POST(request: Request) {
  const limited = guardRequest(request, "demo-book", 5);
  if (limited) return limited;

  let payload: BookPayload;
  try {
    payload = (await request.json()) as BookPayload;
  } catch {
    return fail("invalid", 400);
  }

  const start = Date.parse(clean(payload.start, 40));
  const locale = payload.locale === "en" ? "en" : "pl";
  const visitor: DemoVisitor = {
    name: clean(payload.name, 120),
    email: clean(payload.email, 160),
    company: clean(payload.company, 160),
    note: clean(payload.note, 2000),
  };

  // A bot that filled the hidden field gets the same answer as a person and books nothing.
  if (clean(payload.website, 200)) return Response.json({ ok: true }, { headers: noStore });
  if (typeof payload.elapsedMs !== "number" || payload.elapsedMs < 3000) return fail("too-fast", 400);
  if (!Number.isFinite(start) || !visitor.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitor.email)) return fail("invalid", 400);
  if (!demoBookingEnabled()) return fail("unavailable", 503);

  const now = Date.now();
  try {
    const busy = await hostsBusy(start - 3_600_000, start + 3_600_000, { fresh: true });
    if (!isFreeSlot(start, now, busy)) return fail("taken", 409);
    if (await hasUpcomingDemo(visitor.email, now)) return fail("already-booked", 409);
  } catch (error) {
    console.error("demo book check:", error instanceof Error ? error.message : error);
    return fail("unavailable", 503);
  }

  try {
    const meeting = await createDemoMeeting(visitor, start, locale);
    await notifyInbox(visitor, start, locale, { ok: true, webLink: meeting.webLink });
  } catch (error) {
    const reason = error instanceof GraphError ? error.message : "unexpected error";
    console.error("demo book create:", reason);
    await notifyInbox(visitor, start, locale, { ok: false, reason });
    return fail("not-created", 502);
  }

  return Response.json({ ok: true, start: new Date(start).toISOString() }, { headers: noStore });
}
