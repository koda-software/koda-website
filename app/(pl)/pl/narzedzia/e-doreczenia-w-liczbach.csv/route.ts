import { NO_VOIVODESHIP, STAT_CATEGORIES } from "@/lib/tools/e-delivery-stats";
import { loadStatsSeries } from "@/lib/tools/e-delivery-stats-data";
import { VOIVODESHIPS } from "@/lib/tools/e-delivery-register";

export const revalidate = 86400;

function cell(value: string | number) {
  const text = String(value);
  return /[;"\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** The data page's series as CSV: one row per list version, counts by type and voivodeship. */
export async function GET() {
  const points = await loadStatsSeries();
  const header = [
    "data_listy",
    "plik",
    "zrodlo",
    "razem",
    ...STAT_CATEGORIES.map((category) => `typ_${category.key}`),
    ...VOIVODESHIPS.map((name) => `woj_${name}`),
    "woj_brak",
  ];
  const rows = points.map((point) => [
    point.listDate,
    point.fileName,
    point.source,
    point.total,
    ...STAT_CATEGORIES.map((category) => point.byCategory[category.key]),
    ...VOIVODESHIPS.map((name) => point.byVoivodeship[name] ?? 0),
    point.byVoivodeship[NO_VOIVODESHIP] ?? 0,
  ]);
  // A BOM so Excel opens the Polish letters correctly.
  const body = `﻿${[header, ...rows].map((row) => row.map(cell).join(";")).join("\r\n")}\r\n`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="e-doreczenia-w-liczbach.csv"',
    },
  });
}
