import { strict as assert } from "node:assert";
import { test } from "node:test";
import history from "./e-delivery-history.json";
import type { RegisterRow } from "./e-delivery-register";
import { STAT_CATEGORIES, categoryOf, mergeStatsPoints, registerStats, type StatsPoint } from "./e-delivery-stats";

test("merges the series by list date, earlier sources first", () => {
  const point = (listDate: string, source: string, total = 1): StatsPoint => ({ ...registerStats([], listDate, "x.csv"), total, source });
  const committed = [point("2026-10-16", "https://web.archive.org/a"), point("2026-11-27", "https://web.archive.org/b")];
  const saved = [point("2026-12-04", "https://www.gov.pl/s", 2), point("2026-11-27", "https://www.gov.pl/s", 9)];
  const today = [point("2026-12-11", "https://www.gov.pl/t", 3)];

  const merged = mergeStatsPoints(committed, saved, today);
  assert.deepEqual(merged.map((p) => p.listDate), ["2026-10-16", "2026-11-27", "2026-12-04", "2026-12-11"]);
  // The committed point keeps its archive link over the sync's copy of the same list.
  assert.equal(merged[1].source, "https://web.archive.org/b");
  assert.equal(merged[1].total, 1);
  // Today's list repeats a saved date: nothing is added twice.
  assert.equal(mergeStatsPoints(saved, [point("2026-12-04", "https://www.gov.pl/t")]).length, 2);
});

test("classifies entries by name, first match wins", () => {
  const cases: Array<[string, string]> = [
    ["URZĄD GMINY W ABRAMOWIE", "gmina"],
    ["URZĄD MIASTA I GMINY W ŁOBŻENICY", "gmina"],
    ["URZĄD MIEJSKI W GDAŃSKU", "gmina"],
    ["URZĄD MIASTA STOŁECZNEGO WARSZAWY", "gmina"],
    ["STAROSTWO POWIATOWE W AUGUSTOWIE", "starostwo"],
    ["PODLASKI URZĄD WOJEWÓDZKI W BIAŁYMSTOKU", "voivode"],
    ["URZĄD SKARBOWY W AUGUSTOWIE", "tax"],
    ["PODLASKI URZĄD CELNO-SKARBOWY W BIAŁYMSTOKU", "kas"],
    ["ZAKŁAD UBEZPIECZEŃ SPOŁECZNYCH ODDZIAŁ W BIAŁYMSTOKU", "social_insurance"],
    ["POWIATOWY URZĄD PRACY", "labour"],
    ["KOMENDA POWIATOWA POLICJI W AUGUSTOWIE", "police"],
    ["KOMENDA POWIATOWA PAŃSTWOWEJ STRAŻY POŻARNEJ W AUGUSTOWIE", "fire"],
    ["SĄD REJONOWY W BOLESŁAWCU", "court"],
    ["PROKURATURA REJONOWA W PIASECZNIE", "prosecutor"],
    ["GMINNY OŚRODEK POMOCY SPOŁECZNEJ", "social"],
    ["ZESPÓŁ OBSŁUGI PLACÓWEK OŚWIATOWYCH W ADAMOWIE", "shared_services"],
    ["CENTRUM USŁUG WSPÓLNYCH W ABRAMOWIE", "shared_services"],
    ["ZESPÓŁ SZKÓŁ NR 1", "school"],
    ["Przedszkole Miejskie nr 4", "school"],
    ["POLITECHNIKA GDAŃSKA", "university"],
    ["GMINNA BIBLIOTEKA PUBLICZNA W ABRAMOWIE", "culture"],
    ["SAMODZIELNY PUBLICZNY ZAKŁAD OPIEKI ZDROWOTNEJ W ADAMOWIE", "health"],
    ["ZARZĄD DRÓG POWIATOWYCH W KOZIENICACH", "municipal"],
    ["CENTRUM SPORTU I REKREACJI W AUGUSTOWIE", "sport"],
    ["AMBASADA RZECZYPOSPOLITEJ POLSKIEJ W PARYŻU", "other"],
  ];
  for (const [name, key] of cases) assert.equal(categoryOf(name), key, name);
});

test("counts every row once, by type and by voivodeship", () => {
  const rows: RegisterRow[] = [
    { name: "URZĄD GMINY ADAMÓW", town: "ADAMÓW", voivodeship: "LUBELSKIE", regon: "000000000", ade: "" },
    { name: "URZĄD SKARBOWY W AUGUSTOWIE", town: "AUGUSTÓW", voivodeship: "PODLASKIE", regon: "000000001", ade: "" },
    { name: "AMBASADA RP W BERLINIE", town: "BERLIN", voivodeship: "", regon: "000000002", ade: "" },
  ];
  const stats = registerStats(rows, "2026-11-27", "Podmioty_publiczne_27.11.2026.csv");
  assert.equal(stats.total, 3);
  assert.equal(stats.byCategory.gmina, 1);
  assert.equal(stats.byCategory.tax, 1);
  assert.equal(stats.byCategory.other, 1);
  assert.equal(Object.values(stats.byCategory).reduce((sum, count) => sum + count, 0), 3);
  assert.equal(stats.byVoivodeship.LUBELSKIE, 1);
  assert.equal(stats.byVoivodeship[""], 1);
  assert.equal(Object.keys(stats.byVoivodeship).length, 17);
});

test("the committed history is ordered, complete and adds up", () => {
  const points = history.points;
  assert.ok(points.length >= 10);
  for (let index = 1; index < points.length; index += 1) assert.ok(points[index - 1].listDate < points[index].listDate);
  for (const point of points) {
    const byCategory = point.byCategory as Record<string, number>;
    assert.deepEqual(Object.keys(byCategory), STAT_CATEGORIES.map((category) => category.key));
    assert.equal(Object.values(byCategory).reduce((sum, count) => sum + count, 0), point.total);
    assert.equal(Object.values(point.byVoivodeship as Record<string, number>).reduce((sum, count) => sum + count, 0), point.total);
    assert.match(point.source, /^https:\/\/(web\.archive\.org|www\.gov\.pl)\//);
  }
});
