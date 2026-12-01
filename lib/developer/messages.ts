import type { Locale } from '@/lib/i18n/config';

/** The portal's own interface text. Section content lives in content/developer. */
export const developerMessages = {
  pl: {
    portalName: 'Opero Developer',
    homeTitle: 'Opero Developer',
    homeDescription:
      'Portal dla osób, które budują na Opero: dokumentacja techniczna rozszerzeń, a wkrótce kolejne narzędzia dla twórców.',
    homeLabel: 'Start',
    homeIntro: [
      'Opero Developer to miejsce dla osób, które rozwijają Opero dalej niż pozwala sama konfiguracja: piszą rozszerzenia, łączą Opero z innymi systemami i przygotowują gotowe rozwiązania dla swoich klientów.',
      'Portal podzielony jest na sekcje. Każda ma publiczną stronę, która wyjaśnia, czego dotyczy i jak uzyskać do niej dostęp. Część sekcji jest otwarta dla wszystkich, a część udostępniamy organizacjom, których licencja Opero obejmuje daną funkcję.',
    ],
    programTitle: 'Program Opero Developer',
    programText:
      'Przygotowujemy program dla partnerów i twórców rozszerzeń: wspólne zasady publikowania, wsparcie techniczne i kolejne sekcje tego portalu. Do czasu jego startu dostęp do sekcji daje licencja organizacji w Opero.',
    sectionsTitle: 'Sekcje',
    productDocs: 'Dokumentacja produktu',
    locked: 'Wymaga dostępu',
    unlocked: 'Dostęp otwarty',
    public: 'Publiczna',
    openSection: 'Przejdź do sekcji',
    openDocumentation: 'Otwórz dokumentację',
    howToGetAccess: 'Jak uzyskać dostęp',
    accessSteps:
      'W Opero otwórz Rozszerzenia i kliknij Dokumentacja w nagłówku strony. Opero sprawdzi uprawnienia i otworzy tę sekcję w nowej karcie.',
    cliHint: 'Z wiersza poleceń: uruchom',
    accessRemembered: 'Przeglądarka zapamiętuje dostęp na 7 dni.',
    noticeInvalid:
      'Nie udało się otworzyć dostępu: link wygasł albo jest nieprawidłowy. Linki z Opero działają przez 5 minut. Otwórz dokumentację z Opero jeszcze raz.',
    noticeLocked:
      'Ta strona wymaga dostępu do sekcji. Otwórz ją z Opero, jak opisano poniżej, a wrócisz tu z otwartym dostępem.',
  },
  en: {
    portalName: 'Opero Developer',
    homeTitle: 'Opero Developer',
    homeDescription:
      'The portal for people who build on Opero: the technical documentation for extensions, with more tools for builders to come.',
    homeLabel: 'Home',
    homeIntro: [
      'Opero Developer is the place for people who take Opero further than configuration alone: they write extensions, connect Opero to other systems and prepare ready-made solutions for their customers.',
      'The portal is split into sections. Each has a public page that explains what it covers and how to get access. Some sections are open to everyone; others are open to organizations whose Opero licence includes the feature.',
    ],
    programTitle: 'The Opero Developer Program',
    programText:
      'We are preparing a program for partners and extension builders: shared rules for publishing, technical support and more sections of this portal. Until it starts, access to a section comes with your organization’s Opero licence.',
    sectionsTitle: 'Sections',
    productDocs: 'Product docs',
    locked: 'Needs access',
    unlocked: 'Access open',
    public: 'Public',
    openSection: 'Go to the section',
    openDocumentation: 'Open the documentation',
    howToGetAccess: 'How to get access',
    accessSteps:
      'In Opero, open Extensions and click Documentation in the page header. Opero checks your permissions and opens this section in a new tab.',
    cliHint: 'From the command line, run',
    accessRemembered: 'Your browser remembers the access for 7 days.',
    noticeInvalid:
      'Access could not be opened: the link has expired or is not valid. Links from Opero work for 5 minutes. Open the documentation from Opero again.',
    noticeLocked:
      'This page needs access to the section. Open it from Opero as described below and you will come back here with access.',
  },
} satisfies Record<Locale, Record<string, string | string[]>>;

export type DeveloperMessages = (typeof developerMessages)['en'];

export function developerText(locale: Locale): DeveloperMessages {
  return developerMessages[locale];
}
