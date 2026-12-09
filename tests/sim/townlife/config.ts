/**
 * The town-life checks' switch (track TOWNLIFE-CORE, owner direction v0.69).
 *
 * `TOWNLIFE_ENFORCE` off (now): `report.test.ts` prints every offender and passes, and
 * `enforce.test.ts` holds the line: no check may get worse than `BASELINE` (the counts of
 * 2026-12-09, planning/townlife-core/BASELINE.md). Fixing offenders is always allowed; lower the
 * baseline as they go.
 *
 * `TOWNLIFE_ENFORCE` on: `enforce.test.ts` fails on any offender at all. The integrator turns
 * it on (set the constant to `true`) once the eight TOWNLIFE-<region> tracks have merged.
 * `TOWNLIFE_ENFORCE=1 npx vitest run tests/sim/townlife` tries it locally without the edit.
 */
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;

export const TOWNLIFE_ENFORCE: boolean = false || env?.TOWNLIFE_ENFORCE === '1';

/**
 * The offender counts on 2026-12-09 (main at 9e8795e), lowered as offenders are fixed
 * (TOWNLIFE-tidewater: its six towns, five hall towns, routes, quests and interiors).
 */
export const BASELINE = {
  /** Town pairs whose layouts are more alike than `LAYOUT_SIMILARITY_MAX`. */
  similarTownPairs: 48,
  /** Towns whose plan (hall zone and road band) is shared by more than three towns. */
  townsInOverusedTemplates: 33,
  /** Gate-village pairs with layout similarity above `GATE_SIMILARITY_MAX`. */
  similarGateVillagePairs: 15,
  /** Towns with the hall in the top third beyond half the towns with a hall. */
  hallsAtTopOverHalf: 16,
  /** Routes between two towns with no story trigger or scripted beat. */
  routesWithoutBeat: 31,
  /** Towns with no quest giver. */
  townsWithoutQuestGiver: 34,
  /** Towns whose mending house or store is the same room as another town's (one per room). */
  clonedInteriors: 88,
} as const;
