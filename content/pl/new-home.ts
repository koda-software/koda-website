import { localizeFeaturePath } from "@/lib/i18n/features";
import { localizePath } from "@/lib/i18n/routes";
import { localizeToolPath } from "@/lib/i18n/tools";
import { pathOfUseCase } from "@/lib/i18n/use-cases";
import type { FeaturePillar, HomeIntegrationItem, NewHomeContent } from "../types";
import { homeContent } from "./home";

/*
 * Draft of the repositioned Polish homepage, served at /new-homepage (noindex) while it is refined.
 * Plan and claims gate: vault website/homepage-repositioning-plan.md. Every claim here must map to
 * something Opero does today: no general ledger ("księgowość"), no e-signature, no budget blocking,
 * no approval substitutes, no ERP export yet. Prices and the pilot are proposals awaiting decisions.
 */

const [builder, views, automations, permissions] = homeContent.pillars.items as [FeaturePillar, FeaturePillar, FeaturePillar, FeaturePillar];

const pillarItems: FeaturePillar[] = [
  {
    ...automations,
    navLabel: "Akceptacje",
    title: "Od faktury do decyzji",
    description:
      "Reguły kierują fakturę według kwoty, działu i budżetu. Proste przypadki idą same, wyjątki trafiają do właściwej osoby z terminem i przypomnieniem.",
    capabilities: ["Akceptacja według kwoty i działu", "Etapy z terminami i przypomnieniami", "Reguły, webhooki i API", "AI w krokach procesu"],
    ruleAnimation: automations.ruleAnimation
      ? {
          ...automations.ruleAnimation,
          condition: { title: "Sprawdź kwotę", meta: "Poniżej 5 000 zł?" },
        }
      : undefined,
  },
  {
    ...builder,
    title: "Projektujesz bez programisty",
    description:
      "Obiekty, pola, formularze, układy i menu składasz wizualnie, tak jak naprawdę pracuje firma. Gdy przypadek jest nietypowy, sięgasz po skrypt lub zapytanie SQL.",
  },
  {
    ...views,
    title: "Każda rola widzi swoje",
  },
  {
    ...permissions,
    title: "Kontrola i zgodność",
    description:
      "Uprawnienia sięgają pojedynczego pola, wiele spółek pracuje w jednej organizacji, a każda zmiana zostaje w historii. Logowanie kontem Microsoft i MFA z kluczami sprzętowymi.",
    // The live pillar lists "KSeF i e-Doręczenia"; e-Doręczenia has no screens yet.
    capabilities: ["Role i uprawnienia do pól", "Wiele spółek w organizacji", "Historia każdej zmiany", "SSO, MFA i tokeny API"],
  },
];

const integrationItems: HomeIntegrationItem[] = homeContent.integrations.items
  // Not built yet: only a drawn signature field exists.
  .filter((item) => item.name !== "Podpis kwalifikowany")
  .map((item) => {
    if (item.name === "Anthropic") {
      // A third party's logo; say what it does in our own words.
      return {
        name: "Asystenci AI (MCP)",
        description: "Claude i inni asystenci AI pracują w Opero z Twoimi uprawnieniami: czytają dane i przygotowują konfigurację do zatwierdzenia.",
        icon: "email",
        tone: "slate",
        showName: true,
      };
    }
    if (item.name === "e-Doręczenia") {
      // Backend done, screens still to come.
      return { ...item, description: "Wkrótce: oficjalne doręczenia elektroniczne połączone z obiegiem dokumentów." };
    }
    return item;
  });

export const newHomeContent: NewHomeContent = {
  seo: {
    title: "Opero: obieg faktur z KSeF, dokumentów i procesów",
    description:
      "Polska platforma low-code do obiegu faktur z KSeF, dokumentów i procesów firmy. Pilotaż 30 dni za stałą cenę, w chmurze lub na Twoich serwerach.",
  },
  hero: {
    title: "Faktury z KSeF, obieg dokumentów i Twoje procesy. W jednym systemie.",
    description:
      "Opero to polska platforma dla firm, które wyrosły z Excela i maili, a nie chcą rocznego wdrożenia ERP. Pierwszy proces uruchamiamy w 30 dni, za stałą cenę.",
    primaryCta: "Zarezerwuj pilotaż",
    secondaryCta: "Zobacz cennik",
    support: [
      "Faktura z KSeF sama trafia do właściwej osoby.",
      "Umowy, wnioski i zgłoszenia konfigurujesz bez programisty.",
      "W chmurze w UE albo na Twoich serwerach.",
    ],
    recordDemo: {
      listTitle: "Faktury kosztowe z KSeF",
      focusRow: { number: "FV/12/2026/041", title: "Transport: Trans-Pol sp. z o.o." },
      otherRows: [
        { number: "FV/12/2026/040", title: "Paliwo: karta flotowa", priority: "Flota", stage: "Zaakceptowana" },
        { number: "FV/12/2026/039", title: "Licencje oprogramowania", priority: "IT", stage: "Opisana" },
        { number: "FV/12/2026/038", title: "Wynajem biura, grudzień", priority: "Biuro", stage: "Do zapłaty" },
      ],
      fields: {
        client: "Dostawca",
        clientValue: "Trans-Pol sp. z o.o.",
        priority: "Budżet",
        value: "Kwota brutto",
        valueTyped: "12 480,00 PLN",
      },
      priorityOptions: ["Biuro", "Transport", "Flota", "IT"],
      processLabel: "Obieg faktury",
      stages: [
        { name: "Z KSeF", transition: "Zapisz opis" },
        { name: "Opisana", transition: "Zaakceptuj" },
        { name: "Zaakceptowana", transition: "Przekaż do zapłaty" },
        { name: "Do zapłaty", transition: "" },
      ],
      doneLabel: "Faktura przekazana do zapłaty",
      captions: {
        list: "Faktura <b>przychodzi z KSeF sama</b>",
        form: "Opisujesz ją i <b>przypisujesz do budżetu</b>",
        process: "Akceptacja <b>według kwoty</b>, krok po kroku",
        result: "Wiadomo, <b>co czeka na zapłatę</b>",
      },
    },
  },
  problem: {
    title: "Faktura z KSeF to dopiero początek.",
    description:
      "Od 1 stycznia 2027 KSeF obejmuje wszystkie firmy. Faktura przychodzi elektronicznie, ale ktoś nadal musi ją opisać, zaakceptować, sprawdzić z budżetem i przekazać do zapłaty.",
    items: [
      { title: "Faktura bez właściciela", description: "Nikt nie czuje się w obowiązku jej opisać, więc leży, aż zadzwoni dostawca." },
      { title: "Akceptacja w wątku mailowym", description: "„OK” od kierownika trudno znaleźć po trzech miesiącach, a przy kontroli jeszcze trudniej." },
      { title: "Budżet w arkuszu", description: "Wykonanie planu ktoś przepisuje ręcznie, więc zawsze jest nieaktualne." },
    ],
    link: { label: "Zobacz obieg faktur w Opero", href: pathOfUseCase("obieg-faktur") },
  },
  video: {
    ...homeContent.video,
    title: "Zobacz, jak faktura z KSeF przechodzi przez akceptację.",
    description: "Od pobrania z KSeF, przez opis i akceptację, do przekazania do zapłaty.",
    ariaLabel: "Film o obiegu faktur w Opero",
    src: "/video/obieg-faktur-pl",
  },
  growth: {
    title: "Zaczynasz od faktur. Rośniesz bez zmiany systemu.",
    description:
      "Każdy kolejny proces to konfiguracja w tym samym systemie, na tych samych danych i uprawnieniach, a nie kolejny dostawca i kolejne hasło.",
    rungs: [
      "Faktury kosztowe i sprzedażowe z KSeF.",
      "Budżety i wykonanie planu, aktualne przy każdej fakturze.",
      "Umowy, wnioski i rejestry, które konfigurujesz sam.",
      "Zgłoszenia, helpdesk i portal dla klientów.",
      "Twoje własne procesy i obiekty, gdy firma się zmienia.",
    ],
    cta: "Poznaj platformę",
  },
  pillars: {
    ...homeContent.pillars,
    title: "Jeden system dla procesów, które się zmieniają.",
    description:
      "Dane, akceptacje, dokumenty, raporty i uprawnienia są połączone, zamiast rozchodzić się po mailach, arkuszach i osobnych narzędziach.",
    items: pillarItems,
  },
  ai: {
    title: "Opisz proces. Opero przygotuje go za Ciebie, a Ty zatwierdzasz każdą zmianę.",
    description:
      "AI w Opero nie jest osobnym czatem. Pracuje na Twojej konfiguracji i danych, z uprawnieniami osoby, która z niej korzysta.",
    items: [
      { title: "Claude buduje konfigurację", description: "Formularz, etapy i regułę akceptacji tworzy w Twoim Opero na podstawie opisu procesu." },
      { title: "Każda zmiana to szkic", description: "Widzisz, co powstało, i publikujesz dopiero wtedy, gdy się zgadza." },
      { title: "AI czyta faktury", description: "Odczytuje fakturę kosztową i proponuje opis, a Ty go poprawiasz albo zatwierdzasz." },
    ],
    closing: "Dlatego pilotaż trwa 30 dni, a nie pół roku.",
    link: { label: "Więcej o AI w Opero", href: localizeFeaturePath("pl", "ai") },
  },
  why: {
    title: "Porównujesz systemy obiegu dokumentów?",
    description: "Cztery rzeczy, których zwykle nie znajdziesz razem u jednego dostawcy.",
    items: [
      { title: "KSeF w procesie, nie wtyczka", description: "Faktura z KSeF od razu ma właściciela, opis, budżet i ścieżkę akceptacji. Bez osobnego konektora do systemu ERP." },
      { title: "Na Twoich serwerach, bez licencji Microsoft", description: "Linux i PostgreSQL u Ciebie albo nasza chmura w UE. Bez Windows Server i MS SQL." },
      { title: "Wdraża zespół, który pisze Opero", description: "Bez pośredników. Rozmawiasz bezpośrednio z ludźmi, którzy rozwijają produkt." },
      { title: "Cena znana przed rozmową", description: "Pilotaż i abonament są na stronie. Nie musisz umawiać spotkania, żeby poznać koszt." },
    ],
    comparisonsLabel: "Porównania (wkrótce)",
    comparisons: ["Opero a WEBCON", "Alternatywa dla Intense", "Opero a Symfonia eDokumenty", "Opero a AMODIT"],
  },
  pilot: {
    title: "Pilotaż: jeden proces w produkcji w 30 dni.",
    description:
      "Zaczynamy od procesu, który boli dziś najbardziej, zwykle obiegu faktur kosztowych. Po miesiącu działa na Twoich danych, z Twoim zespołem.",
    steps: [
      { label: "01", title: "Tydzień 1: analiza", description: "Mapujemy proces, role, progi akceptacji i dane, które już masz." },
      { label: "02", title: "Tydzień 2–3: konfiguracja", description: "Ustawiamy Opero i testujemy na Twoich prawdziwych fakturach z KSeF." },
      { label: "03", title: "Tydzień 4: start", description: "Szkolimy zespół i uruchamiamy proces w codziennej pracy." },
      { label: "04", title: "Potem: Twoja decyzja", description: "Kolejny proces w tym samym systemie albo koniec współpracy, bez zobowiązań." },
    ],
    note: "Wdraża zespół, który pisze Opero.",
  },
  pricing: {
    title: "Cena znana przed pierwszą rozmową.",
    description: "Zaczynasz od pilotażu za stałą cenę. Abonament liczymy od liczby osób, które pracują w systemie.",
    plans: [
      { name: "Pilotaż 30 dni", price: "9 900 zł", detail: "netto, jeden proces w produkcji, do 25 osób, szkolenie w cenie. Zaliczamy go na poczet pierwszego roku." },
      { name: "Abonament", price: "od 59 zł", detail: "za użytkownika miesięcznie, rozliczenie roczne, od 10 osób. KSeF i konfiguracja w cenie." },
      { name: "Na Twoich serwerach", price: "wycena w 24 h", detail: "licencja roczna na Twojej infrastrukturze, z aktualizacjami i kopiami zapasowymi." },
    ],
    note: "Osoby, które tylko akceptują, płacą mniej.",
    link: { label: "Zapytaj o wycenę", href: localizePath("pl", "contact") },
  },
  trust: {
    title: "Bez logotypów, za to z konkretami.",
    description:
      "Jesteśmy na początku drogi i nie pokażemy jeszcze ściany logotypów. Pokażemy za to, jak chronimy Twoje dane i kto za tym stoi.",
    items: [
      { title: "Polski producent", description: "KodaSoft tworzy i wdraża Opero w Polsce. Dane rejestrowe firmy podajemy otwarcie." },
      { title: "Dane w UE albo u Ciebie", description: "Chmura w Unii Europejskiej albo instalacja na Twoich serwerach z Linuksem i PostgreSQL." },
      { title: "Bezpieczeństwo, które da się sprawdzić", description: "SSO z kontem Microsoft, MFA z kluczami sprzętowymi, uprawnienia do pola, historia każdej zmiany, kopie zapasowe." },
      { title: "Wspiera wymagania KSC", description: "Kontrola dostępu, uwierzytelnianie wieloskładnikowe i rejestr zdarzeń w jednym systemie." },
    ],
    invite: {
      title: "Szukamy pięciu firm do programu pierwszych wdrożeń.",
      description: "Niższa cena przez pierwszy rok w zamian za opinię, rozmowę referencyjną i wspólne studium przypadku.",
      cta: "Zgłoś firmę",
    },
  },
  integrations: {
    ...homeContent.integrations,
    items: integrationItems,
  },
  tools: {
    title: "Darmowe narzędzia dla księgowości i biura.",
    description: "Dla księgowych i działów finansów. Bez logowania, a wpisane dane nie trafiają na nasze serwery.",
    links: [
      { label: "Podgląd faktur KSeF", href: localizeToolPath("pl", "ksefViewer") },
      { label: "Biała lista VAT", href: localizeToolPath("pl", "whiteList") },
      { label: "Adresy do e-Doręczeń", href: localizeToolPath("pl", "eDelivery") },
      { label: "Kursy walut NBP", href: localizeToolPath("pl", "nbpRate") },
    ],
  },
  finalCta: {
    title: "Pokaż nam jeden proces, który dziś żyje w mailach i arkuszach.",
    description: "Za 30 dni zobaczysz go w Opero, na swoich danych i ze swoim zespołem.",
    primaryCta: "Zarezerwuj pilotaż",
    secondaryCta: "Zobacz, jak działa obieg faktur",
  },
};

export const newHomeCtas = {
  primary: localizePath("pl", "contact"),
  pricing: "#cennik",
  useCase: pathOfUseCase("obieg-faktur"),
};
