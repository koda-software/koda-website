import type { UseCaseLink, UseCasePageContent, UseCaseShot, UseCasesIndexContent } from "@/content/types";
import type { FeatureKey } from "@/lib/i18n/features";
import type { ToolKey } from "@/lib/i18n/tools";
import { pathOfUseCase, useCasesBasePath } from "@/lib/i18n/use-cases";
import { invoiceWorkflowUseCase } from "./obieg-faktur";

export const useCasesIndexContent: UseCasesIndexContent = {
  seo: {
    title: "Zastosowania Opero: obieg faktur, umów i pism",
    description:
      "Zobacz, jak konkretne procesy wyglądają w Opero krok po kroku: obieg faktur kosztowych z KSeF, umowy, korespondencja, dokumenty kadrowe i wnioski.",
  },
  navLabel: "Zastosowania",
  breadcrumbLabel: "Zastosowania",
  hero: {
    title: "Zastosowania",
    description: "Jeden proces na stronę: od wpływu dokumentu do decyzji, na prawdziwych ekranach Opero i z wyraźnie opisanymi ograniczeniami.",
  },
  intro:
    "Opero jest platformą, więc ten sam silnik obsługuje faktury, umowy, pisma i wnioski. Każda strona poniżej pokazuje jeden proces od początku do końca: co dzieje się samo, co ustawia właściciel procesu i gdzie Opero się kończy.",
  planned: [
    { label: "Rejestr korespondencji i e-Doręczenia", description: "Pisma przychodzące i wychodzące z terminem, osobą odpowiedzialną i historią." },
    { label: "Obieg i rejestr umów", description: "Akceptacja umowy, daty obowiązywania i przypomnienie przed końcem." },
    { label: "Obieg dokumentów kadrowych", description: "Wnioski pracownicze, akceptacje przełożonych i terminy badań oraz szkoleń." },
    { label: "Wnioski i akceptacje", description: "Wnioski wewnętrzne ze ścieżką akceptacji zależną od rodzaju i kwoty." },
    { label: "Zapotrzebowania zakupowe", description: "Od zgłoszenia potrzeby, przez akceptację budżetu, po zamówienie." },
  ],
  labels: {
    planned: "W przygotowaniu",
    plannedBadge: "Wkrótce",
    strip: "Zobacz ten proces w Opero",
    allUseCases: "Wszystkie zastosowania",
    shotPlaceholder: "Miejsce na zrzut ekranu",
    downloadPlaceholder: "Miejsce na plik do pobrania",
    facts: "W skrócie",
    factReady: "Od razu",
    factSetup: "Po konfiguracji",
    factOutside: "Poza Opero",
    videoPlay: "Odtwórz film",
    videoSoundOn: "Włącz dźwięk",
    videoSoundOff: "Wyłącz dźwięk",
  },
  opero: {
    title: "Twojego procesu nie ma na liście?",
    body: "Te strony pokazują najczęstsze procesy, a nie zamkniętą listę modułów. W Opero własny obieg układa się z tych samych elementów: obiektu, formularza, etapów i reguł.",
    primaryCta: "Umów demo",
    secondaryCta: "Poznaj Opero",
  },
};

/** Every use-case page, in the order the hub lists them. */
export const useCases: UseCasePageContent[] = [invoiceWorkflowUseCase];

/** The screenshot slots of a page, wherever they sit. */
function shotsOf(page: UseCasePageContent): UseCaseShot[] {
  return [
    page.hero.shot,
    ...page.process.steps.map((step) => step.shot),
    page.rules?.shot,
    ...(page.integrations ?? []).map((item) => item.shot),
  ].flatMap((shot) => shot ?? []);
}

/** What still stands in for real content on a page. Empty means the page can be published. */
export function placeholdersOf(page: UseCasePageContent): string[] {
  return [
    ...shotsOf(page).filter((shot) => !shot.image).map((shot) => `screenshot: ${shot.brief}`),
    ...(page.download && !page.download.file ? [`download: ${page.download.title}`] : []),
  ];
}

// A published page with a placeholder on it would put a dashed box in front of customers and
// search engines, so the build refuses it rather than leaving it to a review to notice.
for (const page of useCases) {
  const placeholders = placeholdersOf(page);

  if (page.status === "published" && placeholders.length) {
    throw new Error(`Use case "${page.slug}" is published but still has placeholders:\n- ${placeholders.join("\n- ")}`);
  }
}

const useCasesBySlug = new Map(useCases.map((page) => [page.slug, page]));

export function getUseCase(slug: string): UseCasePageContent | undefined {
  return useCasesBySlug.get(slug);
}

/** The pages other pages may link to, and that the sitemap and llms.txt list. */
export const publishedUseCases = useCases.filter((page) => page.status === "published");

/**
 * The hub is worth a search result once it lists a few pages; before that it is a one-card list.
 * It exists from the first page on, because that page's breadcrumb needs a real parent.
 */
export const useCasesHubIndexable = publishedUseCases.length >= 3;

function linksFor(pages: UseCasePageContent[]): UseCaseLink[] {
  return pages.map((page) => ({ href: pathOfUseCase(page.slug), label: page.navLabel, description: page.cardDescription }));
}

/** Cards for the hub. Drafts are listed too, so the hub can be reviewed before launch. */
export const useCaseHubLinks = linksFor(useCases);

/** Links to published use-case pages by slug, for strips on related pages. Drafts are dropped. */
export function linksToUseCases(slugs: string[]): UseCaseLink[] {
  return linksFor(publishedUseCases.filter((page) => slugs.includes(page.slug)));
}

/** The use-case pages each feature page and tool leads to, so the money pages point at each other. */
const slugsByFeature: Partial<Record<FeatureKey, string[]>> = {
  documents: ["obieg-faktur"],
  processes: ["obieg-faktur"],
  integrations: ["obieg-faktur"],
};

const slugsByTool: Partial<Record<ToolKey, string[]>> = {
  ksefViewer: ["obieg-faktur"],
  whiteList: ["obieg-faktur"],
  // Tools used while handling a supplier invoice: its exchange rate, an overdue payment, the
  // supplier's registration data.
  nbpRate: ["obieg-faktur"],
  lateInterest: ["obieg-faktur"],
  counterpartyCheck: ["obieg-faktur"],
};

export function featureUseCaseLinks(feature: FeatureKey): UseCaseLink[] {
  return linksToUseCases(slugsByFeature[feature] ?? []);
}

export function toolUseCaseLinks(tool: ToolKey): UseCaseLink[] {
  return linksToUseCases(slugsByTool[tool] ?? []);
}

/**
 * The footer's own column: each published page, then the hub once it is worth a search result
 * (a hub kept out of search is not linked from every page). Present once there is something
 * published behind it.
 */
export const useCasesFooterGroups = publishedUseCases.length
  ? [
      {
        heading: useCasesIndexContent.navLabel,
        links: [
          ...publishedUseCases.map((page) => ({ label: page.navLabel, href: pathOfUseCase(page.slug) })),
          ...(useCasesHubIndexable ? [{ label: useCasesIndexContent.labels.allUseCases, href: useCasesBasePath }] : []),
        ],
      },
    ]
  : [];
