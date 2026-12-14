import type { UseCasePageContent } from "@/content/types";
import { articlePath } from "@/lib/blog/routes";
import { localizeFeaturePath } from "@/lib/i18n/features";
import { localizeToolPath } from "@/lib/i18n/tools";

const ksefGuide = articlePath("pl", "ksef-od-2027");
const receiveGuide = articlePath("pl", "jak-odebrac-fakture-z-ksef");
const workflowGuide = articlePath("pl", "obieg-faktury-kosztowej-krok-po-kroku");
const rolloutGuide = articlePath("pl", "wdrozenie-elektronicznego-obiegu-dokumentow");
const ksefViewer = localizeToolPath("pl", "ksefViewer");
const whiteListTool = localizeToolPath("pl", "whiteList");
const documentsPage = localizeFeaturePath("pl", "documents");
const integrationsPage = localizeFeaturePath("pl", "integrations");
const processesPage = localizeFeaturePath("pl", "processes");
const costInvoiceDocs = "/docs/pl/opero/09-moduly/ksiegowosc/faktury-kosztowe";

/**
 * Electronic cost-invoice workflow with KSeF. The copy was written against Senuto Writer brief
 * 320456 (score 61) and every product claim traces to the feature pages or the docs; the vault
 * note website/obieg-faktur-use-case-draft.md has the sources. No KSeF dates here on purpose:
 * the page links to the "KSeF od 2027" guide so the two cannot disagree.
 */
export const invoiceWorkflowUseCase: UseCasePageContent = {
  slug: "obieg-faktur",
  // The approval matrix template was taken out for now; add a `download` section back once the
  // XLSX exists (a section without its file would block publishing again).
  status: "published",
  // Title and H1 lead with "system": the blog guide's title starts with "Elektroniczny obieg
  // faktur" and outranks this page for that phrase, so the two must not open with the same words.
  seo: {
    title: "System obiegu faktur kosztowych z KSeF",
    description:
      "System obiegu faktur kosztowych: faktury z KSeF trafiają do Opero same, przechodzą opis i akceptację według kwoty, a terminy płatności pilnuje system.",
  },
  shareImage: {
    src: "/opero/use-cases/obieg-faktur/og.jpg",
    width: 1200,
    height: 630,
    alt: "Skrzynka odbiorcza z fakturą od dostawcy i karteczka z pytaniem, kto akceptuje fakturę: pierwsza klatka filmu o obiegu faktur w Opero",
  },
  navLabel: "Obieg faktur kosztowych",
  cardDescription: "Faktura z KSeF sama staje się rekordem z osobą odpowiedzialną, ścieżką akceptacji według kwoty i terminem płatności.",
  hero: {
    title: "System obiegu faktur kosztowych z KSeF",
    description:
      "Elektroniczny obieg faktur w Opero zaczyna się tam, gdzie kończy się KSeF. Faktura od dostawcy sama staje się rekordem z osobą odpowiedzialną, ścieżką akceptacji i terminem płatności. To system obiegu faktur dla firm, które chcą wiedzieć, u kogo leży dokument, a księgowość zostawić w programie, którego używają dziś.",
    primaryCta: "Umów demo",
    secondaryCta: "Zobacz proces krok po kroku",
    shot: {
      brief: "Tablica faktur kosztowych według etapu obiegu: kwota, termin płatności i osoba przypisana.",
      image: { src: "/opero/use-cases/obieg-faktur/etapy-faktur.webp", width: 1318, height: 598, alt: "Tablica faktur kosztowych w Opero z kolumnami Opis merytoryczny, Akceptacja kierownika i Do zapłaty; na kartach numer faktury, kwota, termin płatności i osoba przypisana" },
    },
    video: {
      src: "/video/obieg-faktur-pl",
      name: "Elektroniczny obieg faktur kosztowych z KSeF w Opero",
      description:
        "Faktura kosztowa od wpływu z KSeF do księgowości: weryfikacja duplikatu, opis, akceptacja według kwoty, termin płatności i historia decyzji w Opero.",
      duration: "PT1M18S",
      uploadDate: "2026-12-04",
    },
  },
  problem: {
    title: "Obieg faktur w firmie dziś: mail, arkusz i pytanie „u kogo to leży?”",
    description:
      "W większości firm obieg dokumentów kosztowych wygląda podobnie. Faktura przychodzi na skrzynkę, ktoś przesyła ją dalej z dopiskiem „do akceptacji”, a księgowość prowadzi arkusz, w którym zaznacza, co wróciło. Przepływ dokumentów opiera się na pamięci ludzi, więc nikt nie umie powiedzieć, ile faktur czeka i na kogo.",
    items: [
      { title: "Faktura bez właściciela", icon: "userX", description: "Nikt nie czuje się w obowiązku jej opisać, więc leży." },
      { title: "Akceptacja w wątku mailowym", icon: "mail", description: "„OK” od kierownika trudno znaleźć po trzech miesiącach, a przy kontroli jeszcze trudniej." },
      { title: "Termin płatności w czyjejś głowie", icon: "clock", description: "Telefon od dostawcy przychodzi, zanim ktokolwiek zauważy opóźnienie." },
      { title: "Te same dane wpisywane dwa razy", icon: "copy", description: "Raz do arkusza, raz do programu księgowego." },
    ],
    closing:
      "Uporządkowany proces obiegu nie wymaga wymiany programu księgowego. Cyfrowy obieg dokumentów to też nie skany w folderze: elektroniczny proces obiegu zaczyna się wtedy, gdy każda faktura ma etap, właściciela i termin. Tak rozumiemy elektroniczny obieg faktur w firmie i tak działa system obiegu faktur w Opero.",
  },
  division: {
    title: "KSeF dostarcza fakturę. Elektroniczny obieg faktur kosztowych zaczyna się potem",
    paragraphs: [
      [
        "Krajowy System e-Faktur zmienia sposób, w jaki faktura elektroniczna trafia do firmy: zamiast PDF-a w mailu jest ustrukturyzowany plik XML w państwowym systemie. KSeF nie wie jednak, kto u Was zamówił usługę, kto ma zatwierdzić koszt ani kiedy zrobić przelew. Kogo i od kiedy dotyczy obowiązek, opisujemy w poradniku ",
        { label: "KSeF od 2027", href: ksefGuide },
        ".",
      ],
    ],
    externalLabel: "Co robi KSeF",
    external: ["przyjmuje fakturę od dostawcy,", "nadaje jej numer KSeF,", "przechowuje ją,", "udostępnia ją nabywcy."],
    operoLabel: "Co zostaje po Waszej stronie",
    opero: [
      "przypisanie faktury do osoby, która zna ten koszt,",
      "opis merytoryczny i powiązanie z projektem albo zamówieniem,",
      "akceptacja dokumentów według Waszych progów,",
      "pilnowanie terminu płatności,",
      "przekazywanie dokumentów do księgowości,",
      "historia decyzji, do której da się wrócić.",
    ],
    closing: [
      "Dlatego obieg faktur obejmuje więcej niż pobranie pliku, a system obiegu faktur przejmuje dokument w chwili, w której KSeF kończy swoją rolę. Jak odebrać dokument ręcznie, pokazujemy w poradniku ",
      { label: "jak odebrać fakturę z KSeF", href: receiveGuide },
      ", a pojedynczy XML otworzysz w darmowym ",
      { label: "podglądzie faktury KSeF", href: ksefViewer },
      ".",
    ],
  },
  process: {
    title: "Jak działa obieg faktur kosztowych w Opero",
    description:
      "Proces obiegu faktur w Opero ma sześć kroków, a elektroniczny system pozwala przejść je bez maila i bez arkusza. Poniżej przykładowy obieg faktury od dostawcy na 12 300 PLN brutto, od wpływu do przekazania księgowości. Etapy obiegu faktury ustawiacie sami, więc u Was mogą nazywać się inaczej.",
    diagram: ["KSeF", "Wpływ", "Weryfikacja", "Opis", "Akceptacja według kwoty", "Termin płatności", "Księgowość"],
    diagramLabel: "Droga faktury kosztowej od KSeF do księgowości",
    steps: [
      {
        title: "Wpływ: automatyczne pobieranie faktur z KSeF",
        label: "Wpływ z KSeF",
        paragraphs: [
          "Po włączeniu pobierania Opero odpytuje KSeF domyślnie co 30 minut, a najczęściej co 15, bo taką granicę wyznaczają limity samego KSeF. Każda faktura zakupu staje się fakturą kosztową: NIP sprzedawcy, numer i kwoty są odczytywane z XML-a FA(3), bez przepisywania. Jeśli dostawcy nie ma w kartotece, reguła może go dodać. Kolejny krok generuje PDF z kodem QR do weryfikacji i dołącza go do faktury.",
        ],
        shot: {
          brief: "Faktura kosztowa z KSeF: pozycje, podsumowanie i numer KSeF w szczegółach.",
          image: { src: "/opero/use-cases/obieg-faktur/faktura-z-ksef.webp", width: 1431, height: 840, alt: "Faktura kosztowa w Opero: trzy pozycje, podsumowanie VAT i panel szczegółów z numerem KSeF jako źródłem dokumentu" },
        },
      },
      {
        title: "Weryfikacja: duplikaty i korekty",
        label: "Weryfikacja",
        paragraphs: [
          "Faktura pobrana z KSeF nie wejdzie do obiegu dwa razy: Opero odmawia utworzenia drugiej faktury kosztowej z tym samym numerem KSeF. Fakturę wpisaną ręcznie porównuje z już zarejestrowanymi po dostawcy, numerze i dacie, a gdy znajdzie zgodność, pokazuje na niej ostrzeżenie o możliwym duplikacie. Faktura korygująca staje się korektą powiązaną z oryginałem, a nie osobnym kosztem, który ktoś mógłby zapłacić po raz drugi.",
        ],
        shot: {
          brief: "Ostrzeżenie o potencjalnym duplikacie na karcie faktury kosztowej.",
          image: { src: "/opero/use-cases/obieg-faktur/potencjalny-duplikat.webp", width: 1568, height: 668, alt: "Karta faktury kosztowej w Opero z ostrzeżeniem, że faktura z tym samym dostawcą, numerem i datą może już istnieć" },
        },
      },
      {
        title: "Opis faktury kosztowej",
        label: "Opis",
        paragraphs: [
          "Faktura trafia do osoby, która wie, czego dotyczy koszt. Ta osoba potwierdza, że usługa została wykonana, wiąże dokument z projektem albo zamówieniem i dopisuje komentarz dla akceptującego. Pola opisu ustalacie sami, na przykład dział, projekt czy budżet. Opero nie dekretuje na konta księgowe: dekretacja faktur kosztowych zostaje w programie księgowym.",
        ],
        shot: {
          brief: "Opis faktury: opis biznesowy oraz pola budżetu, działu i numeru zamówienia.",
          image: { src: "/opero/use-cases/obieg-faktur/opis-faktury.webp", width: 1232, height: 973, alt: "Formularz faktury kosztowej w Opero z opisem biznesowym oraz polami Budżet, Dział i Numer zamówienia klienta" },
        },
      },
      {
        title: "Przykładowy proces akceptacji faktur według kwoty",
        label: "Akceptacja",
        paragraphs: [
          "Reguła zna kwotę brutto i rodzaj faktury, a po dodaniu pola także dział, więc może poprowadzić dokument różnymi ścieżkami. W naszym przykładzie wygląda to tak: faktury od dostawców powyżej 10 000 PLN trafiają do kierownika. Nasza faktura na 12 300 PLN od razu pojawia się na jego liście zadań, razem z powiadomieniem. Akceptacja dokumentów nie odbywa się już w mailu: akceptujący zatwierdza fakturę albo odsyła ją z uwagą, a każda decyzja zostaje w historii z osobą, datą i komentarzem.",
        ],
        shot: {
          brief: "Faktura na 12 300 PLN na etapie Akceptacja kierownika z osobą przypisaną.",
          image: { src: "/opero/use-cases/obieg-faktur/akceptacja-kierownika.webp", width: 1568, height: 731, alt: "Faktura kosztowa na 12 300 zł w Opero na etapie Akceptacja kierownika, z procesem Obieg faktury kosztowej i osobą przypisaną do akceptacji" },
        },
      },
      {
        title: "Kontrola kosztów i terminów płatności",
        label: "Termin płatności",
        paragraphs: [
          "Każda faktura kosztowa ma termin płatności i status rozliczenia, więc widać, co jest pilne, a co po terminie. Przypomnienia o przeterminowanych dokumentach przychodzą powiadomieniem, zwykle zbiorczo raz na dobę, żeby nie zasypywać skrzynki. Kontrola kosztów przestaje zależeć od tego, czy ktoś zajrzał do arkusza.",
        ],
        shot: {
          brief: "Faktura po terminie płatności: status rozliczenia i liczba dni po terminie.",
          image: { src: "/opero/use-cases/obieg-faktur/termin-platnosci.webp", width: 1566, height: 622, alt: "Sekcja płatności faktury kosztowej w Opero: status Nieopłacona, oznaczenie 8 dni po terminie i kwota do zapłaty, obok etap Do zapłaty" },
        },
      },
      {
        title: "Dokumenty księgowe trafiają do księgowości, historia zostaje",
        label: "Księgowość",
        paragraphs: [
          "Zatwierdzona faktura idzie do księgowości z kompletem: opisem, decyzjami i plikiem źródłowym. W Opero zostaje jako rekord procesu. Historia zmian dokumentów pokazuje, kto fakturę zarejestrował, kto ją zaakceptował i kiedy. Audyt dokumentów sprowadza się wtedy do otwarcia rekordu, a nie do przeszukiwania skrzynek.",
          "Formalna archiwizacja dokumentów zostaje w KSeF i w księgowości: Opero to nie elektroniczne archiwum dokumentów z harmonogramem retencji, tylko rekord z plikiem, opisem i decyzjami.",
        ],
        shot: {
          brief: "Historia procesu faktury: przejścia między etapami z komentarzami i godzinami.",
          image: { src: "/opero/use-cases/obieg-faktur/historia-procesu.webp", width: 1175, height: 1023, alt: "Oś historii procesu faktury kosztowej w Opero: od wpływu, przez opis i akceptację kierownika, po przekazanie do księgowości, z komentarzami i datami" },
        },
      },
    ],
  },
  rules: {
    title: "Automatyzacja obiegu faktur: workflow, który da się przeczytać",
    paragraphs: [
      "Workflow obiegu faktur to w Opero reguła złożona z kroków: pobierz fakturę z KSeF, utwórz fakturę kosztową, wygeneruj PDF, dołącz go, powiadom właściciela. Każdy krok ma osobną ścieżkę błędu, więc gdy coś się nie uda, ktoś się o tym dowie.",
      [
        "Żeby zautomatyzować obieg faktur, nie trzeba pisać kodu. Warunek „powyżej 10 000 PLN” to pole w kreatorze reguł. Gdy zmienia się struktura firmy, właściciel procesu zmienia próg, a ",
        { label: "workflow", href: processesPage },
        " prowadzi kolejne faktury nową ścieżką. Automatyzacja obiegu dokumentów nie zabiera nikomu decyzji: przejmuje przekazywanie, przypominanie i przepisywanie. Jeśli chcesz usprawnić obieg dokumentów, zacznij właśnie od tych trzech czynności.",
      ],
    ],
    shot: {
      brief: "Reguła, która pobiera fakturę z KSeF i tworzy fakturę kosztową.",
      image: {
        src: "/opero/ksef/invoice-automation-rule.webp",
        width: 1869,
        height: 1179,
        alt: "Reguła Opero, która pobiera fakturę z KSeF, tworzy fakturę kosztową, generuje PDF i go dołącza, z osobną ścieżką błędu dla każdego kroku",
      },
    },
  },
  integrations: [
    {
      title: "Faktury spoza KSeF: skaner dokumentów, PDF i OCR",
      icon: "scan",
      facts: [
        { kind: "ready", text: "Ręczna rejestracja z PDF-em albo skanem w załączniku" },
        { kind: "ready", text: "Ten sam obieg co dla faktury z KSeF" },
        { kind: "setup", text: "Odczyt PDF-a przez AI po podłączeniu dostawcy" },
        { kind: "outside", text: "Wbudowany OCR" },
      ],
      paragraphs: [
        "Nie każdy dokument przyjdzie przez KSeF. Fakturę zagraniczną albo PDF z maila rejestrujesz ręcznie: dostawca z kartoteki, numer, kwoty, termin płatności i plik w załączniku. Papier wystarczy zeskanować i dołączyć skan. Dalej taki dokument idzie tym samym obiegiem co faktura z KSeF.",
        "Opero nie ma wbudowanego OCR. Po podłączeniu dostawcy AI reguła potrafi odczytać załączony PDF, uzupełnić pola i sprawdzić sumy kontrolne NIP i IBAN. Taki import czeka na weryfikację, aż księgowość oznaczy go jako gotowy.",
      ],
    },
    {
      title: "Integracja obiegu faktur: księgowość i system ERP",
      icon: "plug",
      facts: [
        { kind: "ready", text: "API i krok reguły „Wywołaj webhook”" },
        { kind: "setup", text: "Połączenie z programem księgowym albo ERP, napisane raz" },
        { kind: "outside", text: "Księga główna, rejestry VAT i deklaracje" },
        { kind: "outside", text: "Gotowy konektor do konkretnego programu" },
      ],
      paragraphs: [
        "Opero to system zarządzania dokumentami i procesami, a nie program księgowy. Obieg dokumentów finansowych prowadzi Opero, a księgi prowadzi program, który już macie. Opero nie prowadzi księgi głównej, rejestrów VAT ani deklaracji, więc faktury rozliczacie tam, gdzie dotąd: w swoim systemie finansowo-księgowym albo w biurze rachunkowym.",
        [
          "Integracja z systemami księgowymi i ERP działa przez API oraz krok reguły „Wywołaj webhook”. Po zatwierdzeniu faktury reguła wysyła dane do Twojego systemu, a on może odpisać przez API. Gotowego konektora do konkretnych programów nie ma, więc takie połączenie trzeba raz napisać, u Was albo u nas. Szczegóły znajdziesz na stronie ",
          { label: "integracji i zgodności", href: integrationsPage },
          ".",
        ],
      ],
    },
    {
      title: "Biała lista VAT i dane kontrahenta",
      icon: "badgeCheck",
      facts: [
        { kind: "ready", text: "Status VAT i rachunki bankowe sprawdzane na białej liście" },
        { kind: "ready", text: "Nazwa, forma prawna i adres z rejestru REGON" },
        { kind: "ready", text: "Darmowe sprawdzenie pojedynczego rachunku bez logowania" },
      ],
      paragraphs: [
        [
          "Moduł weryfikacji VAT w kartotece kontrahenta sprawdza na białej liście status VAT i rachunki bankowe przy zakładaniu i edycji kontrahenta. Nazwę, formę prawną i adres firmy Opero pobiera z rejestru REGON. Pojedynczy rachunek sprawdzisz też bez logowania, w darmowym narzędziu ",
          { label: "biała lista VAT", href: whiteListTool },
          ".",
        ],
      ],
    },
  ],
  roles: {
    title: "Bezpieczeństwo danych i osoby odpowiedzialne",
    paragraphs: [
      "Zarządzanie dokumentami i zarządzanie dostępem do dokumentów opiera się w Opero na rolach. Każdy dostaje role w organizacji i osobno w każdej spółce, do której należy. Zarządzanie uprawnieniami sięga pojedynczych pól: rola może pracować na formularzu bez pola, którego nie powinna widzieć. Gdy spółek jest kilka, dane dostępowe do KSeF ustawia się osobno dla każdej, więc każdy NIP ma własny certyfikat.",
      "W obiegu faktury biorą udział cztery role. W małej firmie pełnią je dwie osoby, ale warto je nazwać:",
    ],
    items: [
      { title: "Księgowość", icon: "calculator", description: "Widzi wszystkie faktury, ich etap i termin, i dostaje komplet do zaksięgowania." },
      { title: "Właściciel kosztu", icon: "pen", description: "Opisuje fakturę i potwierdza, że usługa została wykonana." },
      { title: "Akceptujący", icon: "userCheck", description: "Dostaje zadanie z kwotą, opisem i plikiem, i podejmuje decyzję." },
      { title: "Zarząd", icon: "briefcase", description: "Widzi faktury powyżej swojego progu i te, które czekają za długo." },
    ],
  },
  benefits: {
    title: "Korzyści elektronicznego obiegu faktur",
    items: [
      "Obieg faktur pomaga odpowiedzieć na najprostsze pytanie: u kogo jest faktura i od kiedy.",
      "Decyzje mają osobę, datę i komentarz, więc przepływ informacji nie zależy od skrzynek mailowych.",
      "Terminy płatności pilnuje system, a nie arkusz.",
      "Dane z KSeF nie są przepisywane ręcznie, więc przepływ dokumentów nie zaczyna się od literówki w kwocie.",
      "Progi i ścieżki zmienia właściciel procesu, bez czekania na dostawcę.",
      "Uporządkowany obieg dokumentów łatwiej skontrolować: historia jest przy rekordzie, a nie w skrzynkach.",
    ],
  },
  wider: {
    title: "Elektroniczny obieg dokumentów: faktury to dopiero początek",
    paragraphs: [
      [
        "Obieg faktur porządkuje też resztę firmy. Każdy obieg dokumentów ma w Opero te same elementy: etapy, role, terminy i historię. Dlatego te same przypomnienia i ścieżki obsłużą umowy, pisma i wnioski, a elektroniczny obieg dokumentów pozwala prowadzić je w jednym miejscu. Opero to ",
        { label: "system EOD", href: documentsPage },
        ", w którym faktura jest jednym z wielu rodzajów dokumentów, a zarządzanie obiegiem dokumentów nie wymaga programisty przy każdej zmianie.",
      ],
    ],
  },
  rollout: {
    title: "Wdrożenie elektronicznego obiegu faktur: zacznij od jednego procesu",
    paragraphs: [
      "Wdrożenie systemu obiegu nie zaczyna się od integracji, tylko od progów i ról. Wdrożenie obiegu faktur zaczynamy od jednego rodzaju dokumentu: faktury kosztowej. Ustalamy pola, etapy akceptacji, limity kwot i uprawnienia, uruchamiamy go na prawdziwych dokumentach i dopiero potem dokładamy kolejne. Obieg konfiguruje się bez programowania, więc późniejsze zmiany wprowadza właściciel procesu.",
      ["Jak rozpisać role i wyjątki krok po kroku, pokazuje poradnik ", { label: "obieg faktury kosztowej krok po kroku", href: workflowGuide }, "."],
      ["Harmonogram, listę kontrolną i składniki kosztu znajdziesz w poradniku ", { label: "wdrożenie elektronicznego obiegu dokumentów", href: rolloutGuide }, "."],
    ],
    steps: [
      { title: "Jeden rodzaj dokumentu", description: "Zaczynamy od faktury kosztowej, a nie od wszystkich dokumentów naraz." },
      { title: "Pola, etapy i progi", description: "Ustalamy pola opisu, etapy akceptacji, limity kwot i uprawnienia." },
      { title: "Prawdziwe dokumenty", description: "Uruchamiamy obieg na bieżących fakturach, a nie na danych testowych." },
      { title: "Kolejne procesy", description: "Dopiero potem dokładamy następne rodzaje dokumentów i integracje." },
    ],
  },
  faq: {
    title: "Najczęstsze pytania o system elektronicznego obiegu faktur",
    items: [
      {
        question: "Czy KSeF zastępuje elektroniczny obieg faktur?",
        answer:
          "Nie. KSeF dostarcza fakturę i ją przechowuje. Nie przypisuje jej do osoby, nie prowadzi akceptacji i nie pilnuje terminu płatności. To zostaje po stronie firmy i tym zajmuje się elektroniczny obieg faktur.",
      },
      {
        question: "Jak faktury z KSeF trafiają do Opero?",
        answer:
          "Po włączeniu pobierania Opero pobiera faktury zakupu w formacie FA(3) domyślnie co 30 minut i zakłada z nich faktury kosztowe. Uwierzytelnia się certyfikatami KSeF, a nie tokenami. Nieudany przebieg niczego nie gubi: następny zaczyna w tym samym miejscu.",
      },
      {
        question: "Co z fakturami, których nie ma w KSeF?",
        answer:
          "Rejestrujesz je ręcznie i dołączasz PDF albo skan. Opero nie ma wbudowanego OCR, ale po podłączeniu dostawcy AI reguła może odczytać PDF za Ciebie. Potem dokument idzie tą samą ścieżką, więc akceptacja dokumentów spoza KSeF wygląda identycznie.",
      },
      {
        question: "Jak działa akceptacja dokumentów według kwoty?",
        answer:
          "W regule, która tworzy fakturę kosztową, dodajesz warunek na kwocie brutto, na przykład „powyżej 10 000 PLN”, i wskazujesz, do kogo trafia dokument. Tak samo ustawisz ścieżkę według działu albo osobną drogę dla korekt.",
      },
      {
        question: "Czy system EOD zastąpi program księgowy?",
        answer:
          "Nie. Opero to system obiegu faktur i dokumentów, nie prowadzi księgi głównej, więc Twój system księgowy albo biuro rachunkowe działa dalej jak dotąd. Opero prowadzi proces wokół księgowości, a dane przekazuje przez API, wywołanie webhooka z reguły albo zapisane zapytanie.",
      },
      {
        question: "Mamy kilka spółek. Czy każda może mieć własny obieg?",
        answer:
          "Tak. Konfigurację budujesz raz i włączasz dla każdej spółki osobno, a certyfikat KSeF może być inny dla każdego NIP-u. Faktury domyślnie zostają w swojej spółce.",
      },
      {
        question: "Czy da się zautomatyzować obieg faktur bez programisty?",
        answer:
          "Tak. Workflow i reguły układasz w kreatorze, a proces obiegu faktur zmienia jego właściciel. Programista przydaje się dopiero przy połączeniu z systemem księgowym przez API.",
      },
      {
        question: "Od czego zacząć wdrożenie obiegu faktur?",
        answer:
          "Od jednego działu i trzech progów. Pokaż nam, jak dziś wygląda obieg faktur w Waszej firmie, a na prezentacji przejdziemy przez to, co zadziała od razu, co trzeba skonfigurować i czego Opero nie zrobi.",
      },
    ],
  },
  related: {
    title: "Zobacz też",
    items: [
      { label: "System elektronicznego obiegu dokumentów", href: documentsPage, description: "Rejestr pism, umowy i wnioski w tym samym obiegu co faktury." },
      { label: "Integracje i KSeF", href: integrationsPage, description: "Wysyłka i odbiór faktur w KSeF, API, webhooki i to, czego Opero do KSeF nie wyśle." },
      { label: "Procesy i workflow", href: processesPage, description: "Etapy, role, terminy i historia dla każdego procesu w firmie." },
      { label: "Obieg faktury kosztowej krok po kroku", href: workflowGuide, description: "Poradnik: role, etapy, macierz akceptacji i wyjątki." },
      { label: "Jak odebrać fakturę z KSeF", href: receiveGuide, description: "Poradnik: gdzie są faktury od dostawców i jak je pobrać." },
      { label: "Podgląd faktury KSeF", href: ksefViewer, description: "Darmowe narzędzie: otwórz plik XML faktury w przeglądarce." },
      { label: "Faktury kosztowe w dokumentacji", href: costInvoiceDocs, description: "Dokumentacja: rejestracja, weryfikacja, akceptacja i terminy płatności." },
    ],
  },
  finalCta: {
    title: "Pokaż nam jeden obieg faktur. Powiemy, co da się z nim zrobić.",
    description: "Na prezentacji przejdziemy przez Wasz proces: co zadziała od razu, co trzeba skonfigurować i czego Opero nie zrobi.",
    primaryCta: "Umów demo",
    secondaryCta: "Poznaj Opero",
  },
};
