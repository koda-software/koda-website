import { demoBooking } from "@/lib/demo-booking/config";
import { demoBookingEnabled, hostsBusy } from "@/lib/demo-booking/graph";
import { freeSlots } from "@/lib/demo-booking/slots";
import { guardRequest } from "@/lib/tools/counterparty-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/**
 * Free demo times for the coming month, as UTC instants: only times when every
 * host is free in Outlook. The widget shows them in the visitor's time zone.
 */
export async function GET(request: Request) {
  const limited = guardRequest(request, "demo-slots", 60);
  if (limited) return limited;

  if (!demoBookingEnabled()) {
    return Response.json({ enabled: false, slots: [] }, { headers: noStore });
  }

  const now = Date.now();
  try {
    const busy = await hostsBusy(now, now + (demoBooking.horizonDays + 1) * 86_400_000);
    const slots = freeSlots(now, busy).map((slot) => new Date(slot).toISOString());
    return Response.json({ enabled: true, meetingMinutes: demoBooking.meetingMinutes, slots }, { headers: noStore });
  } catch (error) {
    console.error("demo slots:", error instanceof Error ? error.message : error);
    return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
