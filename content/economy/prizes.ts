/**
 * Prize money for won trainer battles (owner answer M6). A prize is the role's base times
 * the region scale for k (completed regions when the region was entered; k = 8 is the
 * global championship), rounded down to a multiple of `PRIZE_ROUNDING`. Losing a trainer
 * battle costs exactly the prize it would have paid (`lossPenalty` in src/engine/economy).
 *
 * Difficulty does not change prizes: every difficulty sees the same shop pacing, and a
 * harder setting already costs more through the losses it causes.
 *
 * The championship stage is carried by the role: bracket entrants D–S, councillors, then
 * the champion and the rival of the final stage.
 */
import type { TrainerRole } from '../../src/contracts/trainer';

/** Base prize at k = 0, in marks. */
export const ROLE_PRIZE_BASE: Readonly<Record<TrainerRole, number>> = Object.freeze({
  route: 120,
  factionGrunt: 150,
  story: 300,
  factionAdmin: 500,
  hallMaster: 1200,
  factionLeader: 2000,
  entrantD: 300,
  entrantC: 400,
  entrantB: 500,
  entrantA: 600,
  entrantS: 800,
  councillor: 1200,
  rival: 2000,
  champion: 3000,
});

/** Region scale by k, in per cent (index k = 0..8). */
export const REGION_PRIZE_SCALE_PCT: readonly number[] = Object.freeze([
  100, 150, 210, 280, 360, 450, 550, 660, 780,
]);

/** Prizes are rounded down to this many marks. */
export const PRIZE_ROUNDING = 10;

/**
 * The bonus for a Masterful hall win (owner decision v0.70; `hallGradeBonus` in src/engine/halls),
 * per cent of the hall master's prize. Solid and Overpowered wins pay none.
 */
export const HALL_GRADE_BONUS_PCT = 10;
