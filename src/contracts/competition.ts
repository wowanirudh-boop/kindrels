/**
 * Settled trainer battles (owner answer M6, 2026-12-07; track T19 with the economy, T28).
 *
 * Every trainer battle the competition engine settles (route, hall, championship, rival)
 * produces one `TrainerBattleOutcome`. The economy wires its own `OnBattleSettled` to it: a win
 * credits the prize, a loss debits exactly the prize that battle would have paid. The
 * competition engine never handles money.
 */
import type { BattleKind } from './battle';
import type { RegionId, TrainerId } from './ids';
import type { TrainerRole } from './trainer';

export interface TrainerBattleOutcome {
  /** The opponent: the NPC trainer the player fought. */
  trainerId: TrainerId;
  /** The opponent's role, which prizes are scaled by. */
  role: TrainerRole;
  /** True when the player won. */
  won: boolean;
  /**
   * Names the prize. Stable across retries of the same battle (a bracket redraw, a stage
   * restart), so the economy can pay a win once per key while charging every loss.
   */
  prizeKey: string;
  /** Optional context for the economy's prize table. */
  regionId?: RegionId | 'world';
  kind?: BattleKind;
}

/** The economy's side of the hook. */
export type OnBattleSettled = (outcome: TrainerBattleOutcome) => void;
