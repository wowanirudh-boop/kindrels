/**
 * Prizes and the loss penalty (owner answer M6). Income comes only from trainer, hall and
 * championship wins and from selling finds; a lost trainer battle costs exactly the prize
 * that battle would have paid. The tables are `content/economy/prizes.ts`.
 */
import { PRIZE_ROUNDING, REGION_PRIZE_SCALE_PCT, ROLE_PRIZE_BASE } from '../../../content/economy/prizes';
import type { Difficulty, TrainerRole } from '../../contracts/trainer';

/** What a prize reads from the trainer. A `TrainerDef` satisfies it. */
export interface PrizeTrainer {
  readonly role: TrainerRole;
}

export interface PrizeCtx {
  /** Completed regions when the trainer's region was entered (0–8; 8 is the global championship). */
  readonly k: number;
  /** Accepted for the caller's convenience; difficulty does not change prizes (see prizes.ts). */
  readonly difficulty?: Difficulty;
}

/** The prize a win over this trainer pays, in marks. */
export function prizeFor(trainer: PrizeTrainer, ctx: PrizeCtx): number {
  const scale = Number.isInteger(ctx.k) ? REGION_PRIZE_SCALE_PCT[ctx.k] : undefined;
  if (scale === undefined)
    throw new RangeError(`completed region count must be an integer in 0..8, got ${ctx.k}`);
  const base = ROLE_PRIZE_BASE[trainer.role];
  if (base === undefined) throw new RangeError(`no prize for trainer role ${trainer.role}`);
  return Math.floor((base * scale) / 100 / PRIZE_ROUNDING) * PRIZE_ROUNDING;
}

/** What losing to this trainer costs: exactly its prize (the wallet stops at 0). */
export function lossPenalty(trainer: PrizeTrainer, ctx: PrizeCtx): number {
  return prizeFor(trainer, ctx);
}
