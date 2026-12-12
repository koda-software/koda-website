import { blockingStatuses, demoBooking } from "./config";

/** A busy stretch of one host, as epoch milliseconds. */
export type BusyInterval = { start: number; end: number };

export type SlotRules = {
  timeZone: string;
  openHour: number;
  closeHour: number;
  meetingMinutes: number;
  slotStepMinutes: number;
  minNoticeHours: number;
  horizonDays: number;
};

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string) {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/** The wall-clock date and time of an instant in a zone. */
function wallClock(instant: number, timeZone: string) {
  const parts = Object.fromEntries(
    formatterFor(timeZone)
      .formatToParts(new Date(instant))
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  ) as Record<"year" | "month" | "day" | "hour" | "minute" | "second", number>;
  return parts;
}

/** How far the zone is ahead of UTC at an instant, in milliseconds. */
function zoneOffset(instant: number, timeZone: string) {
  const p = wallClock(instant, timeZone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(instant / 1000) * 1000;
}

/**
 * The instant of a wall-clock time in a zone. Correct away from the hour a
 * daylight-saving change skips or repeats, which working hours never touch.
 */
export function zonedTimeToInstant(year: number, month: number, dayOfMonth: number, hourOfDay: number, timeZone: string) {
  const guess = Date.UTC(year, month - 1, dayOfMonth, hourOfDay);
  const first = guess - zoneOffset(guess, timeZone);
  return guess - zoneOffset(first, timeZone);
}

/**
 * Free meeting starts, as epoch milliseconds, in order: working hours of every
 * day in the zone, on the slot grid, at least the notice after `now` and no
 * later than the horizon, not overlapping any busy interval of any host.
 */
export function freeSlots(now: number, busy: readonly BusyInterval[], rules: SlotRules = demoBooking): number[] {
  const earliest = now + rules.minNoticeHours * hour;
  const latest = now + rules.horizonDays * day;
  const length = rules.meetingMinutes * minute;
  const step = rules.slotStepMinutes * minute;
  const slots: number[] = [];

  const today = wallClock(now, rules.timeZone);
  // Walk calendar days in the zone; UTC noon keeps the date arithmetic clear of offsets.
  for (let offset = 0; offset <= rules.horizonDays + 1; offset += 1) {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + offset, 12));
    const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
    const open = zonedTimeToInstant(y, m, d, rules.openHour, rules.timeZone);
    const close = zonedTimeToInstant(y, m, d, rules.closeHour, rules.timeZone);

    for (let start = open; start + length <= close; start += step) {
      if (start < earliest || start > latest) continue;
      const end = start + length;
      if (busy.some((interval) => interval.start < end && interval.end > start)) continue;
      slots.push(start);
    }
  }

  return slots;
}

/** Whether one start is still offered: on the grid, in the window, and free. */
export function isFreeSlot(start: number, now: number, busy: readonly BusyInterval[], rules: SlotRules = demoBooking) {
  return freeSlots(now, busy, rules).includes(start);
}

type GraphDateTime = { dateTime?: unknown; timeZone?: unknown };
type GraphScheduleItem = { status?: unknown; start?: GraphDateTime; end?: GraphDateTime };
type GraphScheduleInformation = { scheduleId?: unknown; scheduleItems?: unknown; error?: { message?: unknown } | null };

/** A Graph `dateTimeTimeZone` asked for in UTC ("2026-12-11T09:00:00.0000000") as epoch milliseconds. */
function utcDateTime(value: GraphDateTime | undefined) {
  if (typeof value?.dateTime !== "string") return Number.NaN;
  const trimmed = value.dateTime.replace(/(\.\d{3})\d*$/, "$1");
  return Date.parse(/[zZ]|[+-]\d\d:\d\d$/.test(trimmed) ? trimmed : `${trimmed}Z`);
}

/**
 * The busy intervals of every host in a `getSchedule` response asked for with
 * `Prefer: outlook.timezone="UTC"`. A schedule Graph could not read throws, so
 * a calendar that cannot be checked never looks free.
 */
export function busyFromSchedule(response: unknown): BusyInterval[] {
  const value = (response as { value?: unknown } | null)?.value;
  if (!Array.isArray(value)) throw new Error("getSchedule returned no schedules.");

  const busy: BusyInterval[] = [];
  for (const schedule of value as GraphScheduleInformation[]) {
    if (schedule.error) {
      throw new Error(`getSchedule could not read ${String(schedule.scheduleId)}: ${String(schedule.error.message)}`);
    }
    if (!Array.isArray(schedule.scheduleItems)) continue;
    for (const item of schedule.scheduleItems as GraphScheduleItem[]) {
      if (typeof item.status !== "string" || !blockingStatuses.has(item.status)) continue;
      const start = utcDateTime(item.start);
      const end = utcDateTime(item.end);
      if (Number.isFinite(start) && Number.isFinite(end) && end > start) busy.push({ start, end });
    }
  }
  return busy;
}
