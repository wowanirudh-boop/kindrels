/**
 * What a finished battle adds to the trainer's accomplishment ledger (design document §19 v0.37;
 * track CLASS). Rank and class mastery are derived from the ledger (`engine/trainers/ledger`).
 *
 * - every won trainer battle: `battleWin`, with the battle's facts (Calls, combos, faints);
 * - a hall master beaten: `hallWin` instead, with the same facts;
 * - a win over a stronger team (its best level above the player's best): also `upsetWin`;
 * - a capture: `capture` (`first` when the form is new to the player, `hiddenHabitat` in an
 *   underground habitat);
 * - the first wild encounter in an underground habitat: `habitatDiscovered` ("hidden habitat
 *   discovery": the underground habitats are the hidden ones; once per habitat, by flag).
 *
 * Championship titles are recorded by the registrar (`../campaign/championshipRun`), and
 * evolutions by the game when an owned Kindrel's evolution history grows (`SliceGame`).
 * Defeated trainers stay defeated, so no deed can be farmed.
 */
import type { BattleRequest, BattleResult, BattleSetup } from '../../contracts/battle';
import type { ContentDb } from '../../contracts/content';
import type { HabitatId, RegionId, TrainerId } from '../../contracts/ids';
import type { AccomplishmentKind } from '../../contracts/trainer';
import type { FlagState, WorldState } from '../../contracts/world';
import { hallOfTrainer, regionPacks } from '../campaign/regions';
import { battleFacts } from '../trainer/playerClass';

/** What the recorder needs from the game (`SliceGame`; kept structural, no import cycle). */
export interface AccomplishmentHost {
  readonly db: Pick<ContentDb, 'habitats'>;
  readonly flags: { get(): FlagState };
  readonly world: { get(): Pick<WorldState, 'activeRegion'> };
  recordAccomplishment(
    kind: AccomplishmentKind,
    o?: { regionId?: RegionId | 'world'; stats?: Record<string, number> },
  ): void;
  setFlagValue(id: string, v: boolean | number): void;
}
type SliceGame = AccomplishmentHost;

/** The flag set once an underground habitat has been discovered. */
export const habitatFoundFlag = (id: HabitatId | string) => `habitat-found-${id}`;

const bestLevel = (roster: readonly { level: number }[]) => roster.reduce((m, k) => Math.max(m, k.level), 0);

let hiddenIds: Set<string> | null = null;

/** True when the habitat is a hidden (underground) one, in the regions' or the game's habitats. */
export function isHiddenHabitat(g: SliceGame, id: HabitatId | string): boolean {
  hiddenIds ??= new Set(
    [...regionPacks().values()].flatMap((p) => p.habitats.filter((h) => h.underground).map((h) => h.id)),
  );
  return hiddenIds.has(id) || g.db.habitats.get(id as HabitatId)?.underground === true;
}

/** Records the battle's accomplishments. Call before the defeated flag is set. */
export function recordBattleAccomplishments(
  g: SliceGame,
  prepared: { request: BattleRequest; setup: BattleSetup },
  result: BattleResult,
  out: { end: string; caught?: { first: boolean } },
  /** Whether the trainer had already been beaten before this battle. */
  beatenBefore: boolean,
): void {
  const { request, setup } = prepared;
  const regionId = request.wild?.regionId ?? g.world.get().activeRegion ?? undefined;
  const at = regionId ? { regionId } : {};
  const enc = request.wild;
  if (
    enc &&
    isHiddenHabitat(g, enc.habitatId) &&
    g.flags.get()[habitatFoundFlag(enc.habitatId) as never] !== true
  ) {
    g.setFlagValue(habitatFoundFlag(enc.habitatId), true);
    g.recordAccomplishment('habitatDiscovered', at);
  }
  if (out.end === 'caught' && out.caught) {
    const stats: Record<string, number> = {};
    if (out.caught.first) stats.first = 1;
    if (enc && isHiddenHabitat(g, enc.habitatId)) stats.hiddenHabitat = 1;
    g.recordAccomplishment('capture', { ...at, stats });
    return;
  }
  const trainerId = request.trainerIds?.[0] as TrainerId | undefined;
  if (out.end !== 'won' || request.kind === 'wild' || trainerId === undefined || beatenBefore) return;
  const stats = battleFacts(result, 0);
  const hall = hallOfTrainer(trainerId);
  g.recordAccomplishment(hall && hall.hallMasterId === trainerId ? 'hallWin' : 'battleWin', { ...at, stats });
  if (bestLevel(setup.sides[1].roster) > bestLevel(setup.sides[0].roster))
    g.recordAccomplishment('upsetWin', { ...at, stats });
}
