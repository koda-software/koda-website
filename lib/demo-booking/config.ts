/**
 * The rules of the book-a-demo calendar. The widget reads Konrad's and Damian's
 * Outlook calendars through Microsoft Graph and offers only the times when both
 * are free; the meeting is created in the organizer's calendar with the other
 * host and the visitor invited. Plan: kodasoft-vault website/demo-booking-widget-plan.md.
 */
export const demoBooking = {
  /** The mailbox the meeting is created in; Exchange sends the invitation from it. */
  organizer: "konrad@kodasoft.pl",
  /** Everyone who must be free; the organizer is one of them. */
  hosts: ["konrad@kodasoft.pl", "damian@kodasoft.pl"],
  /** Working hours are wall-clock times in this zone, every day of the week. */
  timeZone: "Europe/Warsaw",
  openHour: 10,
  closeHour: 21,
  meetingMinutes: 30,
  slotStepMinutes: 30,
  minNoticeHours: 24,
  horizonDays: 30,
} as const;

/**
 * Graph free/busy statuses that make a host unavailable. Unanswered invitations
 * come back as `tentative`, so they block too; `free` and `workingElsewhere` do not.
 */
export const blockingStatuses: ReadonlySet<string> = new Set(["busy", "tentative", "oof", "unknown"]);
