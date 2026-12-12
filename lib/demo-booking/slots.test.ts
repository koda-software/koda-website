import assert from "node:assert/strict";
import { test } from "node:test";
import { demoBooking } from "./config";
import { busyFromSchedule, freeSlots, isFreeSlot, zonedTimeToInstant } from "./slots";

const at = (iso: string) => Date.parse(iso);
const iso = (ms: number) => new Date(ms).toISOString();

// Saturday 12 Dec 2026, 11:00 in Warsaw (UTC+1).
const now = at("2026-12-12T10:00:00Z");

test("working hours follow Warsaw time across both daylight-saving changes", () => {
  assert.equal(iso(zonedTimeToInstant(2026, 12, 12, 10, "Europe/Warsaw")), "2026-12-12T09:00:00.000Z");
  assert.equal(iso(zonedTimeToInstant(2027, 3, 27, 10, "Europe/Warsaw")), "2027-03-27T09:00:00.000Z");
  assert.equal(iso(zonedTimeToInstant(2027, 3, 28, 10, "Europe/Warsaw")), "2027-03-28T08:00:00.000Z");
  assert.equal(iso(zonedTimeToInstant(2026, 10, 24, 10, "Europe/Warsaw")), "2026-10-24T08:00:00.000Z");
  assert.equal(iso(zonedTimeToInstant(2026, 10, 25, 10, "Europe/Warsaw")), "2026-10-25T09:00:00.000Z");
});

test("slots start 24 hours ahead and end with the last meeting that finishes by 21:00", () => {
  const slots = freeSlots(now, []);
  const sunday = slots.filter((slot) => iso(slot).startsWith("2026-12-13"));
  assert.equal(iso(sunday[0]), "2026-12-13T10:00:00.000Z");
  assert.equal(iso(sunday.at(-1)!), "2026-12-13T19:30:00.000Z");
  assert.equal(sunday.length, 20);
  assert.ok(slots.every((slot) => slot >= now + 24 * 3_600_000));
});

test("no slot is later than one month ahead", () => {
  const slots = freeSlots(now, []);
  assert.ok(slots.at(-1)! <= now + demoBooking.horizonDays * 86_400_000);
  assert.ok(iso(slots.at(-1)!).startsWith("2027-01-11"));
});

test("a slot is gone when either host is busy, and only that slot", () => {
  const busy = [
    { start: at("2026-12-14T09:00:00Z"), end: at("2026-12-14T09:30:00Z") },
    { start: at("2026-12-14T12:15:00Z"), end: at("2026-12-14T12:45:00Z") },
  ];
  const monday = freeSlots(now, busy).filter((slot) => iso(slot).startsWith("2026-12-14")).map(iso);
  assert.ok(!monday.includes("2026-12-14T09:00:00.000Z"));
  assert.ok(monday.includes("2026-12-14T09:30:00.000Z"));
  assert.ok(!monday.includes("2026-12-14T12:00:00.000Z"));
  assert.ok(!monday.includes("2026-12-14T12:30:00.000Z"));
  assert.ok(monday.includes("2026-12-14T13:00:00.000Z"));
});

test("a busy interval that only touches a slot does not block it", () => {
  const busy = [{ start: at("2026-12-14T10:00:00Z"), end: at("2026-12-14T10:30:00Z") }];
  assert.ok(isFreeSlot(at("2026-12-14T09:30:00Z"), now, busy));
  assert.ok(isFreeSlot(at("2026-12-14T10:30:00Z"), now, busy));
  assert.ok(!isFreeSlot(at("2026-12-14T10:00:00Z"), now, busy));
});

test("a start off the grid or outside hours is not a free slot", () => {
  assert.ok(!isFreeSlot(at("2026-12-14T09:10:00Z"), now, []));
  assert.ok(!isFreeSlot(at("2026-12-14T08:30:00Z"), now, []));
  assert.ok(!isFreeSlot(at("2026-12-14T20:00:00Z"), now, []));
});

test("the getSchedule response gives busy, tentative and out-of-office as busy", () => {
  const busy = busyFromSchedule({
    value: [
      {
        scheduleId: "konrad@kodasoft.pl",
        scheduleItems: [
          { status: "busy", start: { dateTime: "2026-12-14T09:00:00.0000000", timeZone: "UTC" }, end: { dateTime: "2026-12-14T10:00:00.0000000", timeZone: "UTC" } },
          { status: "free", start: { dateTime: "2026-12-14T11:00:00.0000000", timeZone: "UTC" }, end: { dateTime: "2026-12-14T12:00:00.0000000", timeZone: "UTC" } },
        ],
      },
      {
        scheduleId: "damian@kodasoft.pl",
        scheduleItems: [
          { status: "tentative", start: { dateTime: "2026-12-14T13:00:00.0000000", timeZone: "UTC" }, end: { dateTime: "2026-12-14T13:30:00.0000000", timeZone: "UTC" } },
          { status: "workingElsewhere", start: { dateTime: "2026-12-14T15:00:00.0000000", timeZone: "UTC" }, end: { dateTime: "2026-12-14T16:00:00.0000000", timeZone: "UTC" } },
          { status: "oof", start: { dateTime: "2026-12-15T00:00:00.0000000", timeZone: "UTC" }, end: { dateTime: "2026-12-16T00:00:00.0000000", timeZone: "UTC" } },
        ],
      },
    ],
  });
  assert.deepEqual(
    busy.map((interval) => [iso(interval.start), iso(interval.end)]),
    [
      ["2026-12-14T09:00:00.000Z", "2026-12-14T10:00:00.000Z"],
      ["2026-12-14T13:00:00.000Z", "2026-12-14T13:30:00.000Z"],
      ["2026-12-15T00:00:00.000Z", "2026-12-16T00:00:00.000Z"],
    ],
  );
  assert.ok(!freeSlots(now, busy).some((slot) => iso(slot).startsWith("2026-12-15")));
});

test("a schedule Graph could not read makes the whole answer fail", () => {
  assert.throws(() => busyFromSchedule({ value: [{ scheduleId: "damian@kodasoft.pl", error: { message: "Access denied" } }] }), /damian@kodasoft.pl/);
  assert.throws(() => busyFromSchedule({}), /no schedules/);
});
