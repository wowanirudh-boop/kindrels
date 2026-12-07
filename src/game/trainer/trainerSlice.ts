/**
 * The `trainer` save slice (REVIEW.md C15; owner trainers-competition): the accomplishment
 * ledger. Trainer rank and class mastery are derived from it (`src/engine/trainers/ledger.ts`)
 * and never stored. Version 1, no migrations yet; a save written before this slice existed
 * has none and loads with `init()`, an empty ledger.
 */
import type { SaveSlice } from '../../contracts/save';
import type { TrainerState } from '../../contracts/trainer';
import { emptyLedger, isAccomplishmentLedger } from '../../engine/trainers/ledger';

export function isTrainerState(x: unknown): x is TrainerState {
  return (
    typeof x === 'object' &&
    x !== null &&
    !Array.isArray(x) &&
    isAccomplishmentLedger((x as TrainerState).ledger)
  );
}

export const TRAINER_SLICE: SaveSlice<TrainerState> = {
  key: 'trainer',
  version: 1,
  init: () => ({ ledger: emptyLedger() }),
  migrations: [],
  validate: isTrainerState,
};
