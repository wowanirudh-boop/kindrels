/**
 * Regional champions field eight Kindrels (owner decision v0.67: matching the party of eight,
 * v0.65), keeping the P6 level rule: the ace stays at the regional champion's band position
 * (`REGIONAL_CHAMPION_BAND_POS`, at most two levels above the player's expected ace), and no
 * level rises.
 *
 * Balance (track CHAMP v4, integrator ruling: eight members, not a harder championship): eight
 * against eight dropped the band-top champion win rate from about 0.75 to about 0.23. The
 * ruling's levers, in order: (a) members 7–8 lower in the spread; (b) a wider spread of the whole
 * team below the ace; (c) the band position, only if needed. Measured: (a) alone tops out near
 * 0.5, because even at the band floor two more Kindrels still absorb hits, and it put members
 * 7–8 at level 1 in the first region. So the shipped balance is (b), `championSpread`. The ace
 * keeps its position. The others, by authored strength, sit `CHAMPION_EXTRA_SPREAD_PER_MILLE`
 * per rank lower, never below `CHAMPION_SPREAD_FLOOR`, just under the band position of a
 * region's first hall. Lever (c) is unused. v4.1 retuned it on the combined gap tracks, where NPC
 * combo kits (two combos per champion Kindrel) and class perks made the champion stronger:
 * 250 → 550 per rank, floor 300 → 250. Numbers: planning/gap-champ/STATUS.md.
 *
 * The authored six keep their order, forms and held items. The added members come from the
 * champion's own region catalog (its roster families), by the champion's type identity:
 *
 * - a champion with a dominant type (at least `DOMINANT_TYPE_MIN` members share it) adds
 *   families of that type;
 * - a champion with a mixed team (a "whole region" theme) adds families whose types the team
 *   does not cover yet, the most uncovered types first.
 *
 * Families already on the team, and those the caller excludes (the High Council's, so the
 * final stage does not repeat the council), are skipped while others remain. Ties are broken
 * by a hash of the champion and family ids, so the choice is stable and not alphabetical.
 */
import type { FamilyId, TypeId } from '../../contracts/ids';
import type { TrainerDef } from '../../contracts/trainer';
import { fnv1a32 } from '../rng';
import { TEAM_SPREAD_PER_MILLE } from '../scaling/level';
import { REGIONAL_CHAMPION_BAND_POS } from './finalStage';
import type { RosterFamily } from './rosterGen';

/** A regional champion's team size (owner decision v0.67). */
export const REGIONAL_CHAMPION_TEAM = 8;
/** Extra band-position spread per team slot below a regional champion's ace (per mille; lever b). */
export const CHAMPION_EXTRA_SPREAD_PER_MILLE = 550;
/** Extra band-position offset of members 7–8, the ones added for the eight (per mille; lever a). */
export const CHAMPION_ADDED_OFFSET = 0;
/**
 * The spread pushes no member below this band position, just under a region's first hall (near
 * 300), so a champion's back line is never far below the region's first hall master.
 */
export const CHAMPION_SPREAD_FLOOR = 250;
/**
 * The most members of a champion's plan core (integrator ruling, provisional, 2026-12-09; track
 * LEADERS-CORE): the plan's `lead` and `winCondition` families, in that order, keep their
 * authored band position and are not spread down. Reduce to 2, then 1, if the champion pins fail.
 * Set to 2 on integ-w35: with 3, champion8's mean fell to 0.667 (Fjord's champion 1.00 → 0.33);
 * with 2 it is 0.750.
 */
export const CHAMPION_PLAN_CORE_MAX = 2;

/** The member indexes of the champion's plan core: lead, then win condition, at most `max`. */
export function championPlanCore(def: TrainerDef, max = CHAMPION_PLAN_CORE_MAX): Set<number> {
  const out = new Set<number>();
  const plan = def.plan;
  if (!plan) return out;
  const names = [...(plan.lead ? [plan.lead] : []), ...(plan.winCondition ?? [])];
  for (const f of names) {
    if (out.size >= max) break;
    const i = def.team.members.findIndex((m, j) => m.familyId === f && !out.has(j));
    if (i >= 0) out.add(i);
  }
  return out;
}

/** Members sharing a type that make it the champion's identity. */
export const DOMINANT_TYPE_MIN = 3;

/** The champion's identity type, or null for a mixed team. */
export function championIdentity(types: readonly (readonly TypeId[])[]): TypeId | null {
  const count = new Map<TypeId, number>();
  for (const ts of types) for (const t of new Set(ts)) count.set(t, (count.get(t) ?? 0) + 1);
  let best: TypeId | null = null;
  let top = 0;
  for (const [t, n] of count)
    if (n > top || (n === top && best !== null && t < best)) {
      best = t;
      top = n;
    }
  return top >= DOMINANT_TYPE_MIN ? best : null;
}

/**
 * The champion with its team filled to `size` from `pool` (see the module note). Unchanged when
 * the team is already that large or the pool has nothing to add. `typesOf` gives a member's
 * types (its family's). The champion spread (`championSpread`) is applied separately.
 */
export function championOfEight(
  def: TrainerDef,
  pool: readonly RosterFamily[],
  typesOf: (familyId: FamilyId) => readonly TypeId[] | undefined,
  exclude: ReadonlySet<string> = new Set(),
  size = REGIONAL_CHAMPION_TEAM,
): TrainerDef {
  const members = def.team.members;
  if (members.length >= size) return def;
  const have = new Set<string>(members.map((m) => m.familyId));
  const types = members.map((m) => typesOf(m.familyId) ?? []);
  const identity = championIdentity(types);
  const covered = new Set<TypeId>(types.flat());
  const tie = (f: RosterFamily) => fnv1a32(`${def.id}|${f.familyId}`);
  const score = (f: RosterFamily): number =>
    identity !== null ? (f.types.includes(identity) ? 2 : 0) : f.types.filter((t) => !covered.has(t)).length;
  const added: RosterFamily[] = [];
  const pick = (allowExcluded: boolean) => {
    const left = pool
      .filter((f) => !have.has(f.familyId) && (allowExcluded || !exclude.has(f.familyId)))
      .sort((a, b) => score(b) - score(a) || tie(a) - tie(b) || (a.familyId < b.familyId ? -1 : 1));
    const f = left[0];
    if (!f) return false;
    added.push(f);
    have.add(f.familyId);
    for (const t of f.types) covered.add(t);
    return true;
  };
  while (members.length + added.length < size && (pick(false) || pick(true)));
  if (added.length === 0) return def;
  return {
    ...def,
    team: { ...def.team, members: [...members, ...added.map((f) => ({ familyId: f.familyId as FamilyId }))] },
  };
}

/**
 * A regional champion's team with the champion spread (see the module note). The ace (the
 * member at the highest band position: usual spread plus authored offset, the first on ties)
 * never moves. The other members, ranked by their authored position, sit `extra · rank` per
 * mille lower (rank 1 is the next strongest), members from index `authored` on (the added ones)
 * a further `added`, and no one is pushed below `floor` by the spread (an authored position
 * already under it is kept). Authored offsets are kept and added to. The plan core
 * (`championPlanCore`: lead and win condition, at most `coreMax`) keeps its authored position too;
 * the others' ranks are unchanged.
 */
export function championSpread(
  def: TrainerDef,
  authored: number,
  extra = CHAMPION_EXTRA_SPREAD_PER_MILLE,
  added = CHAMPION_ADDED_OFFSET,
  floor = CHAMPION_SPREAD_FLOOR,
  coreMax = CHAMPION_PLAN_CORE_MAX,
): TrainerDef {
  const core = championPlanCore(def, coreMax);
  const pos = def.team.members.map((m, i) => -TEAM_SPREAD_PER_MILLE * i + (m.offset ?? 0));
  const order = pos.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p || a.i - b.i);
  const rank = new Map(order.map((x, r) => [x.i, r]));
  const members = def.team.members.map((m, i) => {
    const r = rank.get(i) ?? 0;
    if (r === 0 || core.has(i)) return m;
    const base = (def.relLevel[1] ?? REGIONAL_CHAMPION_BAND_POS) + (pos[i] ?? 0);
    const wanted = base - extra * r + (i >= authored ? added : 0);
    const target = Math.max(Math.min(base, floor), wanted);
    const offset = (m.offset ?? 0) + (target - base);
    const { offset: _old, ...rest } = m;
    return offset !== 0 ? { ...rest, offset } : rest;
  });
  return { ...def, team: { ...def.team, members } };
}
