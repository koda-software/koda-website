/**
 * Counts for the "e-Doręczenia w liczbach" data page: how many public entities on the
 * gov.pl e-Doręczenia list there are, by type and by voivodeship.
 *
 * The list has no "type" column, so the type comes from the entity's name. The patterns
 * run in order and the first match wins (a "Zespół Obsługi Placówek Oświatowych" is shared
 * services, not a school). Everything here is pure: the page and the history script call it.
 */
import { VOIVODESHIPS, type RegisterRow } from "./e-delivery-register";

export const STAT_CATEGORIES = [
  { key: "gmina", label: "Urzędy gmin i miast", pattern: /^URZĄD (GMINY|MIASTA|MIEJSKI|MIASTA I GMINY|GMINY I MIASTA)\b|^URZĄD MIASTA STOŁECZNEGO/ },
  { key: "starostwo", label: "Starostwa powiatowe", pattern: /^STAROSTWO POWIATOWE/ },
  { key: "marshal", label: "Urzędy marszałkowskie", pattern: /^URZĄD MARSZAŁKOWSKI/ },
  { key: "voivode", label: "Urzędy wojewódzkie", pattern: /URZĄD WOJEWÓDZKI/ },
  { key: "tax", label: "Urzędy skarbowe", pattern: /URZĄD SKARBOWY/ },
  { key: "kas", label: "Izby i urzędy celno-skarbowe", pattern: /IZBA ADMINISTRACJI SKARBOWEJ|URZĄD CELNO-SKARBOWY|KRAJOWA INFORMACJA SKARBOWA/ },
  { key: "social_insurance", label: "ZUS i KRUS", pattern: /ZAKŁAD UBEZPIECZEŃ SPOŁECZNYCH|KASA ROLNICZEGO UBEZPIECZENIA/ },
  { key: "labour", label: "Urzędy pracy", pattern: /URZĄD PRACY/ },
  { key: "police", label: "Policja", pattern: /KOMEND[AY]\b.*\bPOLICJI|KOMISARIAT POLICJI/ },
  { key: "fire", label: "Państwowa Straż Pożarna", pattern: /PAŃSTWOWEJ STRAŻY POŻARNEJ/ },
  { key: "court", label: "Sądy", pattern: /^SĄD |\bSĄD (REJONOWY|OKRĘGOWY|APELACYJNY|NAJWYŻSZY)|SĄD ADMINISTRACYJNY/ },
  { key: "prosecutor", label: "Prokuratury", pattern: /PROKURATURA/ },
  { key: "social", label: "Pomoc społeczna", pattern: /POMOCY SPOŁECZNEJ|POMOCY RODZINIE|USŁUG SPOŁECZNYCH|DOM POMOCY|ŚRODOWISKOWY DOM/ },
  { key: "shared_services", label: "Centra usług wspólnych i obsługi oświaty", pattern: /USŁUG WSPÓLNYCH|WSPÓLNEJ OBSŁUGI|OBSŁUGI (OŚWIATY|SZKÓŁ|PLACÓWEK|JEDNOSTEK)|ADMINISTRACJI SZKÓŁ|EKONOMICZNO-ADMINISTRACYJNY/ },
  { key: "school", label: "Szkoły, przedszkola i żłobki", pattern: /SZKOŁ|SZKÓŁ|SZKOLN|PRZEDSZKOL|LICEUM|TECHNIKUM|ŻŁOB|KLUB DZIECIĘCY|PORADNIA PSYCHOLOGICZNO|BURSA|INTERNAT|MŁODZIEŻOWY OŚRODEK|CENTRUM KSZTAŁCENIA/ },
  { key: "university", label: "Uczelnie", pattern: /UNIWERSYTET|POLITECHNIKA|AKADEMIA|UCZELNIA/ },
  { key: "culture", label: "Biblioteki, kultura i muzea", pattern: /BIBLIOTEK|KULTURY|MUZEUM|TEATR|FILHARMONI|GALERIA|OPERA/ },
  { key: "health", label: "Ochrona zdrowia", pattern: /SZPITAL|ZAKŁAD OPIEKI ZDROWOTNEJ|SP ?ZOZ|PRZYCHODNI|SANITARNO|POGOTOWI|NARODOWY FUNDUSZ ZDROWIA/ },
  { key: "municipal", label: "Drogi, wodociągi i gospodarka komunalna", pattern: /ZARZĄD DRÓG|DRÓG I|WODOCI|KOMUNALN|GOSPODARKI MIESZKANIOWEJ/ },
  { key: "sport", label: "Sport i rekreacja", pattern: /SPORTU|REKREACJI/ },
  { key: "other", label: "Pozostałe", pattern: /$^/ },
] as const;

export type StatCategoryKey = (typeof STAT_CATEGORIES)[number]["key"];

/** The type of a list entry, from its name. "other" when no pattern matches. */
export function categoryOf(name: string): StatCategoryKey {
  const upper = name.toLocaleUpperCase("pl-PL").replace(/\s+/g, " ").trim();
  return STAT_CATEGORIES.find((category) => category.pattern.test(upper))?.key ?? "other";
}

/** "" in the list: entities with no voivodeship, such as embassies. */
export const NO_VOIVODESHIP = "";

export type RegisterStats = {
  listDate: string;
  fileName: string;
  total: number;
  byCategory: Record<StatCategoryKey, number>;
  byVoivodeship: Record<string, number>;
};

/** One version of the list on the data section, with where it was read from. */
export type StatsPoint = RegisterStats & { source: string };

/**
 * The series the section shows: the committed history, then the points the daily sync saved,
 * then today's list. One point per list date; an earlier source wins, so a committed point keeps
 * its Internet Archive link. Sorted by date.
 */
export function mergeStatsPoints(...sources: StatsPoint[][]): StatsPoint[] {
  const byDate = new Map<string, StatsPoint>();
  for (const points of sources) {
    for (const point of points) if (!byDate.has(point.listDate)) byDate.set(point.listDate, point);
  }
  return [...byDate.values()].sort((a, b) => a.listDate.localeCompare(b.listDate));
}

export function registerStats(rows: RegisterRow[], listDate: string, fileName: string): RegisterStats {
  const byCategory = Object.fromEntries(STAT_CATEGORIES.map((category) => [category.key, 0])) as Record<StatCategoryKey, number>;
  const byVoivodeship: Record<string, number> = Object.fromEntries([...VOIVODESHIPS, NO_VOIVODESHIP].map((name) => [name, 0]));

  for (const row of rows) {
    byCategory[categoryOf(row.name)] += 1;
    byVoivodeship[row.voivodeship] = (byVoivodeship[row.voivodeship] ?? 0) + 1;
  }

  return { listDate, fileName, total: rows.length, byCategory, byVoivodeship };
}
