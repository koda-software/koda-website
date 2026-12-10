import type { DemoPageContent } from "../types";

export const demoContent: DemoPageContent = {
  seo: {
    title: "Umów demo Opero",
    description:
      "Wybierz termin 30-minutowego demo Opero z zespołem KodaSoft. Przynieś jeden proces z Twojej firmy i zobacz, jak działa w Opero.",
  },
  hero: {
    title: "Umów demo Opero.",
    description: "Wybierz termin, który Ci pasuje. Zaproszenie z linkiem do Teams przyjdzie od razu.",
  },
  expect: {
    title: "Jak wygląda rozmowa.",
    items: [
      {
        title: "Opowiedz, jak pracujecie",
        description: "Jak na co dzień działa Twoja firma: kto co akceptuje, którędy krążą dokumenty, co wciąż żyje w mailach i arkuszach.",
      },
      {
        title: "Zobacz to w Opero",
        description: "Pokażemy, jak ten sposób pracy wygląda w Opero - dopasowany do Waszego procesu, a nie ogólna prezentacja.",
      },
      {
        title: "Konkretna odpowiedź",
        description: "Po rozmowie będziesz wiedzieć, czy Opero pasuje i czego wymagałoby wdrożenie.",
      },
    ],
  },
  calendar: {
    frameTitle: "Wybierz termin demo Opero",
    openInNewTab: "Otwórz kalendarz w nowej karcie",
    note: "Kalendarz dostarcza Microsoft Bookings. Dane wpisane w nim trafiają do naszego konta Microsoft 365.",
    privacyLinkLabel: "Polityka prywatności",
    unavailable: "Rezerwacja online jest chwilowo niedostępna. Napisz do nas, a zaproponujemy termin.",
  },
  fallback: {
    text: "Żaden termin nie pasuje? Napisz do nas, znajdziemy inny.",
    linkLabel: "Formularz kontaktowy",
  },
};
