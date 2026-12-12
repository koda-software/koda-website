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
  booking: {
    label: "Wybierz termin demo Opero",
    dayHeading: "Wybierz dzień",
    timeHeading: "Wybierz godzinę",
    timeZoneNote: "Godziny w Twojej strefie czasowej: {zone}",
    pickDay: "Wybierz dzień w kalendarzu, a pokażemy wolne godziny.",
    loading: "Sprawdzamy wolne terminy...",
    empty: "W najbliższym miesiącu nie mamy wolnych terminów. Napisz do nas, a zaproponujemy inny.",
    unavailable: "Rezerwacja online jest chwilowo niedostępna. Napisz do nas, a zaproponujemy termin.",
    selectedLabel: "Wybrany termin",
    changeLabel: "Zmień termin",
    nameLabel: "Imię i nazwisko",
    emailLabel: "E-mail służbowy",
    companyLabel: "Firma",
    noteLabel: "Co chcesz zobaczyć?",
    notePlaceholder: "Np. obieg faktur kosztowych, wnioski urlopowe, CRM...",
    consent: "Wysyłając formularz, przekazujesz nam te dane, abyśmy mogli umówić spotkanie.",
    consentLinkLabel: "Polityka prywatności",
    submitLabel: "Umów demo",
    submittingLabel: "Rezerwujemy...",
    successTitle: "Demo umówione.",
    successText: "Zaproszenie z linkiem do Teams na {when} wysłaliśmy na {email}. Jeśli go nie widzisz, zajrzyj do spamu.",
    errors: {
      taken: "Ten termin właśnie się zajął. Wybierz inny.",
      alreadyBooked: "Masz już umówione demo na ten adres. Szczegóły są w zaproszeniu w Twojej skrzynce.",
      invalid: "Sprawdź imię i adres e-mail.",
      tooFast: "Coś poszło za szybko. Spróbuj jeszcze raz.",
      failed: "Nie udało się utworzyć spotkania. Dostaliśmy Twoje dane i odezwiemy się mailowo.",
    },
  },
};
