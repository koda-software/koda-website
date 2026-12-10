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
  calendar: {
    frameTitle: "Choose a time for an Opero demo",
    openInNewTab: "Open the calendar in a new tab",
    note: "The calendar is provided by Microsoft Bookings. What you enter there goes to our Microsoft 365 account.",
    privacyLinkLabel: "Privacy policy",
    unavailable: "Online booking is not available right now. Write to us and we will suggest a time.",
  },
  fallback: {
    text: "No time that works? Write to us and we will find one.",
    linkLabel: "Contact form",
  },
};
