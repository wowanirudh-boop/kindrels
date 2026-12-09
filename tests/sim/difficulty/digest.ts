/**
 * Casual and Normal must not change (owner decision v0.76; track DIFFICULTY). A digest of every
 * content trainer's built team on Casual and Normal, at k 0, the trainer's own region's k and
 * k 8, so a change to the team builder that touches those difficulties shows up as a changed
 * digest. `casual-normal.test.ts` compares with the fixture recorded on the base before v0.76.
 */
import { bandFor } from '../../../src/contracts/bands';
import type { RegionId, TypeId } from '../../../src/contracts/ids';
import { type Difficulty, memberOnDifficulty, type TrainerDef } from '../../../src/contracts/trainer';
import { fnv1a32 } from '../../../src/engine/rng';
import { buildNpcTeam, NpcTeamError } from '../../../src/engine/trainers';
import { hallOfTrainer } from '../../../src/game/campaign/regions';
import { gameDb } from '../../../src/game/slice/game';
import { REGION_BY_K } from '../../../tools/balance/difficulty';

/** The difficulties whose teams must stay as they were. */
export const UNCHANGED_DIFFICULTIES: readonly Difficulty[] = ['casual', 'normal'];

/** A stable JSON string (sorted keys). */
export function stable(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(stable).join(',')}]`;
  if (x && typeof x === 'object')
    return `{${Object.keys(x as object)
      .sort()
      .filter((k) => (x as Record<string, unknown>)[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${stable((x as Record<string, unknown>)[k])}`)
      .join(',')}}`;
  return JSON.stringify(x);
}

/** The game's database: content plus every region's, the slice's and the story's trainers. */
let db0: ReturnType<typeof gameDb> | undefined;
const DB = () => {
  db0 ??= gameDb();
  return db0;
};

const hex = (s: string) => fnv1a32(s).toString(16).padStart(8, '0');

/**
 * The definition as difficulty `d` sees it (owner decision v0.76): only the members fielded on `d`,
 * without the `difficulties` fields. Before v0.76 every view was the definition itself, so a
 * trainer whose Casual or Normal view still hashes to the recorded `def` must build as it did,
 * however much Hard and Master content a region has staged on it since.
 */
export function defView(t: TrainerDef, d: Difficulty): TrainerDef {
  const { difficulties: _t, ...rest } = t;
  return {
    ...rest,
    team: {
      ...t.team,
      members: t.team.members
        .filter((m) => memberOnDifficulty(m, d))
        .map((m) => {
          const { difficulties: _m, ...mm } = m;
          return mm;
        }),
    },
  };
}

/** The k values a trainer is built at: 0, its region's k and 8. */
function ksOf(t: TrainerDef): number[] {
  const own = t.regionId === 'global' ? -1 : REGION_BY_K.indexOf(t.regionId as RegionId);
  return [...new Set([0, own, 8].filter((k) => k >= 0))].sort((a, b) => a - b);
}

export interface TrainerDigest {
  /** The trainer definition's hash: a changed definition is not comparable. */
  def: string;
  /**
   * Per difficulty, the hash of the definition as that difficulty sees it (`defView`). Not in the
   * fixture (recorded before `difficulties` existed, when every view equalled `def`).
   */
  views?: Partial<Record<Difficulty, string>>;
  /** `<difficulty>@k<k>` → the built team's hash. */
  teams: Record<string, string>;
}

/** The digest of one trainer (a refused build is digested as its error). */
export function trainerDigest(t: TrainerDef, db = DB()): TrainerDigest {
  const identity = hallOfTrainer(t.id)?.identity;
  const deps = { db, ...(identity !== undefined ? { keepType: identity as TypeId } : {}) };
  const teams: Record<string, string> = {};
  for (const difficulty of UNCHANGED_DIFFICULTIES)
    for (const k of ksOf(t)) {
      const regionId = t.regionId === 'global' ? (REGION_BY_K[Math.min(k, 7)] as RegionId) : undefined;
      try {
        const team = buildNpcTeam(
          t,
          { k, band: bandFor(k), difficulty, saveSeed: 76, ...(regionId ? { regionId } : {}) },
          deps,
        );
        teams[`${difficulty}@k${k}`] = hex(stable(team));
      } catch (e) {
        if (!(e instanceof NpcTeamError)) throw e;
        teams[`${difficulty}@k${k}`] = `error:${hex(e.message)}`;
      }
    }
  const views: Partial<Record<Difficulty, string>> = {};
  for (const d of UNCHANGED_DIFFICULTIES) views[d] = hex(stable(defView(t, d)));
  return { def: hex(stable(t)), views, teams };
}

/** Every content trainer's digest, by id. */
export function allDigests(): Record<string, TrainerDigest> {
  const out: Record<string, TrainerDigest> = {};
  const db = DB();
  for (const t of [...db.trainers.values()].sort((a, b) => (a.id < b.id ? -1 : 1)))
    out[t.id] = trainerDigest(t, db);
  return out;
}
