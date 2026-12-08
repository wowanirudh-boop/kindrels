/**
 * Growth after a battle (track UX-W2): what the battle view shows once a battle ends (the XP bar
 * filling, "Level up!", the stat changes, moves learned) and which Kindrels to offer evolution.
 * Pure, so the sim tests read the same report the browser plays.
 *
 * - XP fill: each party Kindrel that earned XP, from its XP into the level before the battle to
 *   the position after, one segment per level (a level-up wraps the bar to empty).
 * - Moves learned at a new level go to the learned library (GDD v0.29, v0.30). One that the
 *   Kindrel can use is equipped in a free move slot when there is one (decision UX-W2 D2); with
 *   every slot full it stays in the library, and the panel says so.
 * - Evolution (GDD v0.24): offered when a Kindrel meets every requirement after a battle and did
 *   not before it (the progression report's `evolutionNowAvailable`). "Not now" keeps it
 *   eligible, so it is not offered again after every battle; the Kindrel's details reach it.
 */
import type { ContentDb } from '../../contracts/content';
import { STAT_KEYS, type StatKey } from '../../contracts/form';
import type { FormId, KindrelUid, MoveId, TypeId } from '../../contracts/ids';
import { type Kindrel, LEVEL_CAP } from '../../contracts/kindrel';
import { canUseMove, formOf } from '../../engine/progression/kindrel';
import { LOADOUT_SLOTS } from '../../engine/progression/library';
import type { KindrelProgress } from '../../engine/progression/pipeline/applyBattle';
import { statsAt } from '../../engine/progression/stats';
import { xpToNext } from '../../engine/progression/xp/xp';

export interface StatChange {
  stat: StatKey;
  from: number;
  to: number;
}

export interface LearnedMove {
  moveId: MoveId;
  name: string;
  /** Equipped in a free slot; otherwise it waits in the library. */
  equipped: boolean;
  /** Not equipped because every move slot is full (else the form cannot use it). */
  slotsFull: boolean;
}

/** One stretch of the XP bar: within one level, from one fill (0–1) to another. */
export interface XpSegment {
  level: number;
  from: number;
  to: number;
  /** The bar reached the end of this level (a level-up follows). */
  levelUp: boolean;
}

/** What one party Kindrel gained in a battle, for the battle view. */
export interface GrowthEntry {
  uid: KindrelUid;
  name: string;
  formId: FormId;
  types: readonly TypeId[];
  xp: number;
  /** EP gained in the battle (design document §12; track EVO). */
  ep: number;
  fromLevel: number;
  toLevel: number;
  segments: XpSegment[];
  /** Every stat at the old and the new level (empty without a level-up). */
  stats: StatChange[];
  moves: LearnedMove[];
  /** It meets every evolution requirement now and did not before the battle. */
  evolutionReady: boolean;
}

/** XP into the level as a share of the level (1 at the cap). */
export function xpFill(level: number, xpInLevel: number): number {
  if (level >= LEVEL_CAP) return 1;
  return Math.max(0, Math.min(1, xpInLevel / xpToNext(level)));
}

/** The bar's stretches from one XP position to another. */
export function xpSegments(
  from: { level: number; xpInLevel: number },
  to: { level: number; xpInLevel: number },
): XpSegment[] {
  const out: XpSegment[] = [];
  let fill = xpFill(from.level, from.xpInLevel);
  for (let level = from.level; level < to.level; level++) {
    out.push({ level, from: fill, to: 1, levelUp: true });
    fill = 0;
  }
  const end = xpFill(to.level, to.xpInLevel);
  if (end > fill || out.length === 0) out.push({ level: to.level, from: fill, to: end, levelUp: false });
  return out;
}

/** The stat changes between two levels of one form. */
export function statChanges(
  db: Pick<ContentDb, 'forms'>,
  formId: FormId,
  from: number,
  to: number,
): StatChange[] {
  if (to <= from) return [];
  const base = formOf(db, formId).base;
  const a = statsAt(base, from);
  const b = statsAt(base, to);
  return STAT_KEYS.map((stat) => ({ stat, from: a[stat], to: b[stat] }));
}

/**
 * Equips each newly learned move the form can use in a free move slot (decision UX-W2 D2), in
 * the order learned; the rest stay in the library. Returns the Kindrel and which were equipped.
 */
export function equipLearned(
  k: Kindrel,
  learned: readonly MoveId[],
  db: Pick<ContentDb, 'forms' | 'moves'>,
): { kindrel: Kindrel; equipped: Set<MoveId> } {
  const equipped = new Set<MoveId>();
  if (learned.length === 0) return { kindrel: k, equipped };
  const form = formOf(db, k.formId);
  const moves = [...k.loadout.moves];
  while (moves.length < LOADOUT_SLOTS.moves) moves.push(null);
  for (const id of learned) {
    const def = db.moves.get(id);
    if (!def || !canUseMove(form, def) || moves.includes(id)) continue;
    const at = moves.indexOf(null);
    if (at < 0) break;
    moves[at] = id;
    equipped.add(id);
  }
  if (equipped.size === 0) return { kindrel: k, equipped };
  return { kindrel: { ...k, loadout: { ...k.loadout, moves } }, equipped };
}

/** The growth report of a battle, from the party before it, after it, and progression's report. */
export function growthReport(
  before: readonly Kindrel[],
  after: readonly Kindrel[],
  report: readonly KindrelProgress[],
  db: Pick<ContentDb, 'forms' | 'moves'>,
  equipped: ReadonlyMap<KindrelUid, ReadonlySet<MoveId>> = new Map(),
): GrowthEntry[] {
  const out: GrowthEntry[] = [];
  for (const r of report) {
    const was = before.find((k) => k.uid === r.uid);
    const now = after.find((k) => k.uid === r.uid);
    if (!was || !now || (r.xp <= 0 && r.ep <= 0 && !r.evolutionNowAvailable)) continue;
    const form = formOf(db, now.formId);
    const eq = equipped.get(r.uid);
    const slots = [...now.loadout.moves];
    const full = slots.length >= LOADOUT_SLOTS.moves && !slots.slice(0, LOADOUT_SLOTS.moves).includes(null);
    out.push({
      uid: r.uid,
      name: now.nickname ?? form.name,
      formId: now.formId,
      types: form.types,
      xp: r.xp,
      ep: r.ep,
      fromLevel: was.level,
      toLevel: now.level,
      segments: r.xp > 0 ? xpSegments(was, now) : [],
      stats: statChanges(db, now.formId, was.level, now.level),
      moves: r.movesLearned.map((moveId) => ({
        moveId,
        name: db.moves.get(moveId)?.name ?? moveId,
        equipped: eq?.has(moveId) ?? false,
        slotsFull: !(eq?.has(moveId) ?? false) && full,
      })),
      evolutionReady: r.evolutionNowAvailable,
    });
  }
  return out;
}

/** The Kindrels to offer evolution after a battle, in party order. */
export function evolutionOffers(growth: readonly GrowthEntry[]): KindrelUid[] {
  return growth.filter((g) => g.evolutionReady).map((g) => g.uid);
}
