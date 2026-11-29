import "server-only";
import { GOV_REGISTER_PAGE } from "./e-delivery";
import history from "./e-delivery-history.json";
import { mergeStatsPoints, registerStats, type StatsPoint } from "./e-delivery-stats";
import { blobConfigured, loadIndex, readStatsHistory } from "./e-delivery-store";

export type { StatsPoint } from "./e-delivery-stats";

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * The counts for the data section, from three places, oldest first:
 * - the committed history (scripts/tools/update-e-delivery-history.mts), back to December 2024;
 * - every list version the daily sync has seen since, saved in Blob (e-delivery/stats-history.json);
 * - today's list, in case the sync has not saved it yet.
 * Whatever cannot be read in time is left out, so the section always has at least the committed history.
 */
export async function loadStatsSeries(timeoutMs = 8_000): Promise<StatsPoint[]> {
  const committed = history.points as StatsPoint[];

  const [saved, today] = await Promise.all([
    blobConfigured() ? withTimeout(readStatsHistory(), timeoutMs).catch(() => []) : Promise.resolve([]),
    withTimeout(loadIndex(), timeoutMs)
      .then((loaded): StatsPoint[] => [{ ...registerStats(loaded.index.rows, loaded.listDate, loaded.fileName), source: GOV_REGISTER_PAGE }])
      .catch((): StatsPoint[] => []),
  ]);

  return mergeStatsPoints(committed, saved, today);
}
