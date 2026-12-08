/**
 * Regional champions field eight Kindrels (owner decision v0.67: matching the party of eight,
 * v0.65), keeping the P6 level rule: the ace stays at the regional champion's band position
 * (`REGIONAL_CHAMPION_BAND_POS`, at most two levels above the player's expected ace), and the
 * added members take the usual team spread below it, so no level rises.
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
import type { RosterFamily } from './rosterGen';

/** A regional champion's team size (owner decision v0.67). */
export const REGIONAL_CHAMPION_TEAM = 8;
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
 * types (its family's).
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
