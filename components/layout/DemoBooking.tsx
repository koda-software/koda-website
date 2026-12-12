"use client";

import Link from "next/link";
import { FormEvent, type ReactNode, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import CalendarCheckIcon from "lucide-react/dist/esm/icons/calendar-check.mjs";
import type { Locale } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routes";
import type { DemoPageContent } from "@/content/types";

type DemoBookingProps = {
  locale: Locale;
  content: DemoPageContent["booking"];
  /** Shown under the message when the calendar cannot be loaded or has no free time: the contact form. */
  fallbackForm: ReactNode;
};

type LoadState = "loading" | "ready" | "empty" | "unavailable";
type Step = "pick" | "form" | "done";

const inputClass =
  "mt-1.5 min-h-11 w-full rounded-[var(--radius-button)] border border-[rgba(2,2,13,0.12)] bg-white px-3.5 py-2.5 text-[0.98rem] text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-muted-light)] focus:border-[var(--color-blue)]";
const labelClass = "block text-[0.9rem] font-medium text-[var(--color-ink)]";
const headingClass = "m-0 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]";
const linkClass =
  "font-semibold text-[var(--color-ink)] underline decoration-[rgba(2,2,13,0.25)] underline-offset-4 transition-colors duration-150 hover:text-[var(--color-blue)]";

/** "2026-12-14" for an instant, in a zone. */
function dayKey(instant: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

/** Noon UTC of a day key: safe for date arithmetic and weekday lookups. */
function keyNoon(key: string) {
  return Date.parse(`${key}T12:00:00Z`);
}

function addDays(key: string, days: number) {
  return new Date(keyNoon(key) + days * 86_400_000).toISOString().slice(0, 10);
}

type SlotsResult = { state: LoadState; slots: number[] };

/** Free times from the server, as epoch milliseconds. */
async function loadSlots(): Promise<SlotsResult> {
  try {
    const response = await fetch("/api/demo/slots", { cache: "no-store" });
    const body = (await response.json()) as {
      enabled?: boolean;
      slots?: string[];
    };
    if (!response.ok || body.enabled === false) return { state: "unavailable", slots: [] };
    const slots = (body.slots ?? []).map((value) => Date.parse(value)).filter(Number.isFinite);
    return { state: slots.length ? "ready" : "empty", slots };
  } catch {
    return { state: "unavailable", slots: [] };
  }
}

/**
 * The book-a-demo widget: a month of days, the free times of the chosen day in
 * the visitor's own time zone, then a short form. Free times and the booking
 * come from `/api/demo/slots` and `/api/demo/book`, which talk to Microsoft 365.
 */
export function DemoBooking({ locale, content, fallbackForm }: DemoBookingProps) {
  const formId = useId();
  const [load, setLoad] = useState<LoadState>("loading");
  const [slots, setSlots] = useState<number[]>([]);
  // Only rendered once the slots arrive, which is always in the browser, so the server's zone never shows.
  const [timeZone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Warsaw");
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [step, setStep] = useState<Step>("pick");
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    note: "",
    website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const formOpenedAt = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const applySlots = useCallback((result: SlotsResult) => {
    setSlots(result.slots);
    setLoad(result.state);
  }, []);

  useEffect(() => {
    let active = true;
    loadSlots().then((result) => {
      if (active) applySlots(result);
    });
    return () => {
      active = false;
    };
  }, [applySlots]);

  // When the form opens for a time: the booking refuses a submit sooner than a person could type.
  useEffect(() => {
    if (step !== "form") return;
    formOpenedAt.current = performance.now();
    // On a phone the form opens below the calendar: bring it into view.
    if (window.matchMedia("(max-width: 899px)").matches) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step, slot]);

  const byDay = useMemo(() => {
    const map = new Map<string, number[]>();
    for (const instant of slots) {
      const key = dayKey(instant, timeZone);
      map.set(key, [...(map.get(key) ?? []), instant]);
    }
    return map;
  }, [slots, timeZone]);

  const days = useMemo(() => [...byDay.keys()].sort(), [byDay]);
  const activeDay = day && byDay.has(day) ? day : (days[0] ?? null);

  /** Whole weeks, Monday first, from the week of the first free day to the week of the last. */
  const weeks = useMemo(() => {
    if (!days.length) return [];
    const mondayOffset = (key: string) => (new Date(keyNoon(key)).getUTCDay() + 6) % 7;
    let cursor = addDays(days[0], -mondayOffset(days[0]));
    const last = addDays(days.at(-1)!, 6 - mondayOffset(days.at(-1)!));
    const rows: string[][] = [];
    while (cursor <= last) {
      rows.push(Array.from({ length: 7 }, (_, index) => addDays(cursor, index)));
      cursor = addDays(cursor, 7);
    }
    return rows;
  }, [days]);

  const formats = useMemo(() => {
    const tag = locale === "pl" ? "pl-PL" : "en-GB";
    return {
      weekday: new Intl.DateTimeFormat(tag, {
        weekday: "short",
        timeZone: "UTC",
      }),
      month: new Intl.DateTimeFormat(tag, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
      monthShort: new Intl.DateTimeFormat(tag, {
        month: "short",
        timeZone: "UTC",
      }),
      dayLong: new Intl.DateTimeFormat(tag, {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      }),
      time: new Intl.DateTimeFormat(tag, {
        hour: "2-digit",
        minute: "2-digit",
        timeZone,
      }),
      when: new Intl.DateTimeFormat(tag, {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
        timeZone,
      }),
    };
  }, [locale, timeZone]);

  function chooseSlot(instant: number) {
    setSlot(instant);
    setStep("form");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (slot === null || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/demo/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          start: new Date(slot).toISOString(),
          locale,
          elapsedMs: Math.round(performance.now() - formOpenedAt.current),
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (response.ok && body.ok) {
        setStep("done");
        return;
      }
      if (body.error === "taken") {
        setStep("pick");
        setSlot(null);
        applySlots(await loadSlots());
        setError(content.errors.taken);
      } else if (body.error === "already-booked") setError(content.errors.alreadyBooked);
      else if (body.error === "invalid") setError(content.errors.invalid);
      else if (body.error === "too-fast") setError(content.errors.tooFast);
      else setError(content.errors.failed);
    } catch {
      setError(content.errors.failed);
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "done" && slot !== null) {
    return (
      <div aria-live="polite" className="mx-auto max-w-[40rem] py-6 text-center">
        <CalendarCheckIcon aria-hidden="true" className="mx-auto h-10 w-10 text-[var(--color-blue)]" strokeWidth={1.5} />
        <h2 className="mb-3 mt-5 text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-tight text-[var(--color-ink)]">{content.successTitle}</h2>
        <p className="m-0 text-[1.04rem] leading-[1.7] text-[var(--color-muted)]">
          {content.successText.replace("{when}", formats.when.format(slot)).replace("{email}", form.email)}
        </p>
      </div>
    );
  }

  if (load === "loading") {
    return (
      <p aria-live="polite" className="m-0 py-6 text-center text-[1.04rem] leading-[1.7] text-[var(--color-muted)]">
        {content.loading}
      </p>
    );
  }

  // No connection to Microsoft 365, or no free time: the contact form right here instead.
  if (load !== "ready") {
    return (
      <div className="mx-auto max-w-[48rem]">
        <p aria-live="polite" className="mb-8 mt-0 text-[1.04rem] leading-[1.7] text-[var(--color-muted)]">
          {load === "empty" ? content.empty : content.unavailable}
        </p>
        {fallbackForm}
      </div>
    );
  }

  const zoneNote = content.timeZoneNote.replace("{zone}", timeZone.replaceAll("_", " "));

  return (
    <div
      aria-label={content.label}
      className="mx-auto grid max-w-[60rem] grid-cols-[19.5rem_minmax(0,1fr)] overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border-light)] bg-white shadow-[0_1px_2px_rgba(2,2,13,0.04),0_16px_40px_-20px_rgba(2,2,13,0.18)] max-[767px]:grid-cols-1"
      role="group"
    >
      <div className="border-r border-[var(--color-border-light)] bg-[var(--color-paper-soft)] p-6 max-[767px]:border-b max-[767px]:border-r-0 max-[480px]:p-4">
        <h2 className={headingClass}>{content.dayHeading}</h2>
        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {weeks[0].map((key) => (
            <span className="pb-1 text-[0.68rem] font-medium uppercase tracking-[0.04em] text-[var(--color-muted)]" key={`h-${key}`}>
              {formats.weekday.format(keyNoon(key)).replace(".", "").slice(0, 3)}
            </span>
          ))}
          {weeks.flat().map((key) => {
            const free = byDay.has(key);
            const selected = key === activeDay;
            const dayNumber = Number(key.slice(8));
            const showMonth = dayNumber === 1 || key === weeks[0][0];
            return (
              <button
                aria-label={formats.dayLong.format(keyNoon(key))}
                aria-pressed={selected}
                className={`relative flex h-10 flex-col items-center justify-center rounded-[0.6rem] text-[0.88rem] tabular-nums transition-colors max-[767px]:h-11 ${
                  selected
                    ? "bg-[var(--color-ink)] font-semibold text-white"
                    : free
                      ? "bg-white font-semibold text-[var(--color-ink)] shadow-[inset_0_0_0_1px_var(--color-border-light)] hover:shadow-[inset_0_0_0_1px_var(--color-blue)] hover:text-[var(--color-blue)]"
                      : "cursor-default text-[var(--color-muted-light)]"
                }`}
                disabled={!free}
                key={key}
                onClick={() => {
                  setDay(key);
                  setSlot(null);
                  setStep("pick");
                  setError("");
                }}
                type="button"
              >
                {showMonth ? (
                  <span className="absolute top-[0.2rem] text-[0.52rem] font-semibold uppercase leading-none tracking-[0.04em] opacity-70">
                    {formats.monthShort.format(keyNoon(key)).replace(".", "")}
                  </span>
                ) : null}
                <span className={showMonth ? "mt-2 leading-none" : "leading-none"}>{dayNumber}</span>
              </button>
            );
          })}
        </div>
        <p className="mb-0 mt-4 text-[0.78rem] leading-[1.5] text-[var(--color-muted)]">{zoneNote}</p>
      </div>

      <div className="min-w-0 scroll-mt-24 p-6 max-[480px]:p-4" ref={panelRef}>
        {step === "form" && slot !== null ? (
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-[0.75rem] bg-[var(--color-paper-soft)] px-4 py-3">
              <p className="m-0 text-[0.98rem] leading-[1.45] text-[var(--color-ink)]">
                <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">{content.selectedLabel}</span>
                <span className="block font-semibold first-letter:uppercase">{formats.when.format(slot)}</span>
              </p>
              <button className={`${linkClass} text-[0.88rem]`} onClick={() => setStep("pick")} type="button">
                {content.changeLabel}
              </button>
            </div>

            <div aria-hidden="true" className="hidden">
              <label htmlFor={`${formId}-website`}>Website</label>
              <input
                autoComplete="off"
                id={`${formId}-website`}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                tabIndex={-1}
                value={form.website}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 max-[639px]:grid-cols-1">
              <label className={labelClass} htmlFor={`${formId}-name`}>
                {content.nameLabel}
                <span aria-hidden="true" className="ml-0.5 text-[var(--color-blue)]">
                  *
                </span>
                <input
                  autoComplete="name"
                  className={inputClass}
                  id={`${formId}-name`}
                  maxLength={120}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  value={form.name}
                />
              </label>
              <label className={labelClass} htmlFor={`${formId}-email`}>
                {content.emailLabel}
                <span aria-hidden="true" className="ml-0.5 text-[var(--color-blue)]">
                  *
                </span>
                <input
                  autoComplete="email"
                  className={inputClass}
                  id={`${formId}-email`}
                  maxLength={160}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  type="email"
                  value={form.email}
                />
              </label>
            </div>
            <label className={labelClass} htmlFor={`${formId}-company`}>
              {content.companyLabel}
              <input
                autoComplete="organization"
                className={inputClass}
                id={`${formId}-company`}
                maxLength={160}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                value={form.company}
              />
            </label>
            <label className={labelClass} htmlFor={`${formId}-note`}>
              {content.noteLabel}
              <textarea
                className={`${inputClass} min-h-24 resize-y leading-[1.6]`}
                id={`${formId}-note`}
                maxLength={2000}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder={content.notePlaceholder}
                value={form.note}
              />
            </label>

            <p className="m-0 text-[0.8rem] leading-[1.6] text-[var(--color-muted)]">
              {content.consent}{" "}
              <Link
                className="underline decoration-[var(--color-blue)]/40 underline-offset-2 transition-colors hover:text-[var(--color-ink)]"
                href={localizePath(locale, "privacy")}
              >
                {content.consentLinkLabel}
              </Link>
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button className="action action-ink disabled:cursor-not-allowed disabled:opacity-60" disabled={submitting} type="submit">
                <CalendarCheckIcon aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                {submitting ? content.submittingLabel : content.submitLabel}
              </button>
              {error ? (
                <p aria-live="polite" className="m-0 text-[0.9rem] leading-[1.55] text-[#9b1c1c]">
                  {error}
                </p>
              ) : null}
            </div>
          </form>
        ) : (
          <div>
            <h2 className={headingClass}>{content.timeHeading}</h2>
            {activeDay ? (
              <>
                <p className="mb-0 mt-3 text-[1.02rem] font-semibold text-[var(--color-ink)] first-letter:uppercase">
                  {formats.dayLong.format(keyNoon(activeDay))}
                </p>
                <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2">
                  {(byDay.get(activeDay) ?? []).map((instant) => (
                    <button
                      className="h-10 rounded-[0.6rem] border border-[var(--color-border-light)] bg-white text-[0.9rem] font-semibold tabular-nums text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white"
                      key={instant}
                      onClick={() => chooseSlot(instant)}
                      type="button"
                    >
                      {formats.time.format(instant)}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-4 text-[var(--color-muted)]">{content.pickDay}</p>
            )}
            {error ? (
              <p aria-live="polite" className="mb-0 mt-4 text-[0.9rem] leading-[1.55] text-[#9b1c1c]">
                {error}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
