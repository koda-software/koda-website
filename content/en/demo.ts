import type { DemoPageContent } from "../types";

export const demoContent: DemoPageContent = {
  seo: {
    title: "Book an Opero Demo",
    description:
      "Pick a time for a 30-minute Opero demo with the KodaSoft team. Bring one process from your company and see how it runs in Opero.",
  },
  hero: {
    title: "Book a demo of Opero.",
    description: "Pick a time that suits you. The invitation with a Teams link arrives straight away.",
  },
  booking: {
    label: "Choose a time for an Opero demo",
    dayHeading: "Pick a day",
    timeHeading: "Pick a time",
    timeZoneNote: "Times in your time zone: {zone}",
    pickDay: "Pick a day in the calendar to see the free times.",
    loading: "Checking free times...",
    empty: "We have no free times in the coming month. Write to us and we will suggest one.",
    unavailable: "Online booking is not available right now. Write to us and we will suggest a time.",
    selectedLabel: "Your time",
    changeLabel: "Change time",
    nameLabel: "Full name",
    emailLabel: "Work email",
    companyLabel: "Company",
    noteLabel: "What would you like to see?",
    notePlaceholder: "E.g. cost invoice approval, leave requests, CRM...",
    consent: "By sending the form you give us these details so we can arrange the meeting.",
    consentLinkLabel: "Privacy policy",
    submitLabel: "Book the demo",
    submittingLabel: "Booking...",
    successTitle: "Your demo is booked.",
    successText: "We sent the invitation with a Teams link for {when} to {email}. If you can't see it, check your spam folder.",
    errors: {
      taken: "That time was just taken. Please pick another.",
      alreadyBooked: "You already have a demo booked with this address. The details are in the invitation in your inbox.",
      invalid: "Please check your name and email address.",
      tooFast: "That was a bit too fast. Please try again.",
      failed: "We couldn't create the meeting. We have your details and will email you.",
    },
  },
};
