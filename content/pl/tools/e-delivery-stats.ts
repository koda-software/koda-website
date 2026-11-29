/**
 * Copy for the "e-Doręczenia w liczbach" section of the Polish e-Doręczenia tool page.
 * Numbers are never typed here: the section fills them in from the gov.pl list
 * (lib/tools/e-delivery-stats-data.ts).
 */
export const eDeliveryStatsAnchor = "e-doreczenia-w-liczbach";
export const eDeliveryStatsCsvPath = "/pl/narzedzia/e-doreczenia-w-liczbach.csv";

/** Gminy in Poland on 1.01.2026 (MSWiA, baza JST). */
export const GMINY_IN_POLAND = 2479;
/** The day the e-Doręczenia obligation started for public entities. */
export const PUBLIC_DEADLINE = "2025-01-01";

export const eDeliveryStatsContent = {
  title: "e-Doręczenia w liczbach",
  description: "Ile urzędów, szkół i innych podmiotów publicznych ma adres do e-Doręczeń: liczby z listy gov.pl od grudnia 2024, według typu i województwa.",
  intro: "Ile podmiotów publicznych ma już adres do e-Doręczeń. Liczymy listę Ministerstwa Cyfryzacji z gov.pl od grudnia 2024 i odświeżamy dane codziennie. Stan na {date}.",
  tiles: {
    total: "podmiotów publicznych z adresem do e-Doręczeń",
    gmina: "urzędów gmin i miast na liście, przy {gminy} gminach w Polsce",
    growth: "więcej niż na liście z {date}",
    thisYear: "nowych podmiotów od początku {year} roku",
  },
  chart: {
    title: "Liczba podmiotów na liście",
    description: "Kolejne wersje listy z gov.pl. Pionowa linia to 1 stycznia 2025, od kiedy podmioty publiczne muszą mieć adres do e-Doręczeń.",
    deadline: "1.01.2025: obowiązek",
    tableToggle: "Pokaż dane w tabeli",
    columns: ["Wersja listy", "Podmiotów"],
  },
  findings: {
    title: "Co pokazują dane",
    items: [
      "Lista urosła z {first} podmiotów ({firstDate}) do {last} ({lastDate}), czyli o {growthPct}.",
      "Największy skok przyszedł z terminem: od {firstDate} do {afterDeadlineDate} na listę trafiło {deadlineJump} podmiotów, prawie wszystkie urzędy skarbowe ({taxBefore} → {taxAfter}) w ostatnich jedenastu dniach 2024 roku.",
      "Urzędów gmin i miast jest dziś {gmina}, przy {gminy} gminach w Polsce. W grudniu 2024 było ich {gminaFirst}.",
      "Prawie połowa listy to szkoły, przedszkola i żłobki: {school} wpisów, {schoolShare} wszystkich.",
      "Sądów na liście jest {court}, a prokuratur {prosecutor}. Zanim wyślesz pismo do sądu przez e-Doręczenia, sprawdź, czy ma adres.",
      "Od początku {year} roku przybyło {thisYear} podmiotów, średnio {perMonth} miesięcznie.",
    ],
  },
  byType: {
    title: "Podmioty według typu",
    toggle: "Pokaż tabelę według typu",
    intro: "Typ ustalamy z nazwy podmiotu, bo lista z gov.pl nie ma takiej kolumny. Szczegóły w opisie metody.",
    columns: ["Typ", "{firstDate}", "{yearStartDate}", "{lastDate}", "Zmiana od {firstDate}"],
  },
  byVoivodeship: {
    title: "Podmioty według województwa",
    toggle: "Pokaż tabelę według województwa",
    columns: ["Województwo", "Podmiotów", "Udział"],
    none: "Bez województwa (np. ambasady)",
  },
  method: {
    title: "Skąd są dane i jak liczymy",
    paragraphs: [
      "Źródłem jest lista podmiotów publicznych, które korzystają z e-Doręczeń, publikowana przez Ministerstwo Cyfryzacji na gov.pl. Każda wersja listy ma datę w nazwie pliku. Najnowszą pobieramy codziennie, starsze odczytujemy z kopii strony gov.pl w Internet Archive (co najwyżej jedna na miesiąc).",
      "Liczymy wpisy na liście. Jeden urząd z kilkoma adresami albo oddziałami może mieć kilka wpisów. Na liście są tylko podmioty publiczne: firm, adwokatów ani osób prywatnych tu nie ma.",
      "Typ podmiotu ustalamy z nazwy, według listy wzorców (np. „URZĄD SKARBOWY”, „STAROSTWO POWIATOWE”). Wpisy, których nazwa nie pasuje do żadnego wzorca, są w grupie „Pozostałe”. Liczby dla typów są więc przybliżone; suma zawsze zgadza się z liczbą wpisów.",
      "Liczbę gmin w Polsce (2479 na 1 stycznia 2026) podajemy za bazą JST MSWiA.",
    ],
    sources: [{ label: "MSWiA: baza JST (liczba gmin)", href: "https://www.gov.pl/web/mswia/baza-jst" }],
    archiveTitle: "Wersje listy z Internet Archive:",
  },
  reuse: {
    body: "Dane z tej sekcji możesz wykorzystać w artykule, raporcie albo prezentacji. Podaj źródło: KodaSoft, „e-Doręczenia w liczbach”, z linkiem do tej strony.",
    csv: "Pobierz dane (CSV)",
  },
};
