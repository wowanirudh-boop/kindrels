/**
 * Settling trainer battles for the economy (owner answer M6). Every trainer battle the player
 * finishes, won or lost, produces one `TrainerBattleOutcome`; the economy (T28) subscribes
 * with `onBattleSettled` and pays or charges the prize. Money itself is not handled here.
 */
import type { BattleKind } from '../../contracts/battle';
import type { OnBattleSettled, TrainerBattleOutcome } from '../../contracts/competition';
import type { TrainerDef } from '../../contracts/trainer';

/**
 * A route, story, faction or hall trainer's prize key: the trainer id itself, the key the
 * economy also uses for a world trainer (T28's `prizeKeyOf`), so one trainer pays once
 * whichever path reports it.
 */
export function trainerPrizeKey(id: string): string {
  return id;
}

/** The outcome of an ordinary trainer battle (route, story, faction, hall). */
export function trainerOutcome(
  trainer: TrainerDef,
  won: boolean,
  kind: BattleKind = 'trainer',
): TrainerBattleOutcome {
  return {
    trainerId: trainer.id,
    role: trainer.role,
    won,
    prizeKey: trainerPrizeKey(trainer.id),
    regionId: trainer.regionId === 'global' ? 'world' : trainer.regionId,
    kind,
  };
}

/** A list of subscribers; `settle` calls each in subscription order. */
export interface BattleSettledHub {
  /** Subscribes; returns the unsubscribe function. */
  onBattleSettled(fn: OnBattleSettled): () => void;
  /** Delivers one outcome to every subscriber. */
  settle: OnBattleSettled;
}

export function createBattleSettledHub(): BattleSettledHub {
  const subs: OnBattleSettled[] = [];
  return {
    onBattleSettled(fn) {
      subs.push(fn);
      return () => {
        const i = subs.indexOf(fn);
        if (i >= 0) subs.splice(i, 1);
      };
    },
    settle(outcome) {
      for (const fn of [...subs]) fn(structuredClone(outcome));
    },
  };
}
