/** Helpers shared by the Kindrel tabs and the evolution flow. */
import type { ContentDb } from '../../../../contracts/content';
import type { EvoCondition } from '../../../../contracts/form';
import type { MoveId } from '../../../../contracts/ids';
import type { Kindrel } from '../../../../contracts/kindrel';
import type { EquippedMove, MoveDef } from '../../../../contracts/move';
import { moveStaminaCost } from '../../../../engine/battle/core';
import { conditionMet, type EvoContext } from '../../../../engine/progression/evolution';
import { libraryEntry, masteryRank, toEquippedMove } from '../../../../engine/progression/library';
import { st } from '../strings';

/**
 * EP for display: one decimal at most, no float noise (FIX-PROGRESS; speedrun-canopy bug C:
 * "101.7 − 100 = 1.7000000000000028 EP carries over").
 */
export function epText(ep: number): number {
  return Math.round(ep * 10) / 10;
}

const NO_COUNTERS = { guardChain: 0, healUses: 0 };

/** A move's stamina cost now, with its mastery and variant (combat derives it from the tier). */
export function moveCost(k: Kindrel, move: MoveDef): number {
  const entry = libraryEntry(k, move.id);
  const eq: EquippedMove = entry ? toEquippedMove(entry, move) : { moveId: move.id };
  return moveStaminaCost(move, eq, NO_COUNTERS);
}

export function rankOf(k: Kindrel, id: MoveId): number {
  const e = libraryEntry(k, id);
  return e ? masteryRank(e.masteryPts) : 0;
}

/** A condition as a checklist line. */
export function conditionText(c: EvoCondition, db: ContentDb): string {
  switch (c.kind) {
    case 'catalyst':
      return st('evo.cond.catalyst', { item: db.items.get(c.itemId)?.name ?? c.itemId });
    case 'expertise':
      return st('evo.cond.expertise', { type: st(`type.${c.type}`), points: c.minPoints });
    case 'technique':
      return st('evo.cond.technique', {
        move: db.moves.get(c.moveId)?.name ?? c.moveId,
        rank: c.minMasteryRank,
      });
    case 'talent':
      return st('evo.cond.talent', { talent: c.talentId });
    case 'habitat':
      return st('evo.cond.habitat');
    case 'weather':
      return st('evo.cond.weather', { weather: c.weather });
  }
}

export interface CheckLine {
  label: string;
  ok: boolean;
}

/** The checklist of one edge: EP first, then each condition. */
export function edgeChecks(
  k: Kindrel,
  edge: { ep: number; conditions: EvoCondition[] },
  db: ContentDb,
  evo: EvoContext,
): CheckLine[] {
  return [
    { label: st('evo.cond.ep', { ep: epText(edge.ep), have: epText(k.ep) }), ok: k.ep >= edge.ep },
    ...edge.conditions.map((c) => ({ label: conditionText(c, db), ok: conditionMet(k, c, evo) })),
  ];
}
