/**
 * The economy side of `onBattleSettled` (owner answer M6). The championship track (T19)
 * reports every trainer battle outcome as `{ trainerId, role, won, prizeKey }`; the world
 * reports script trainer battles the same way. A win credits the prize, a loss debits the
 * penalty, which equals the prize.
 *
 * `BattleSettledOutcome` is a local type until T19's outcome type is on main; it is the
 * shape T19's brief names, plus an optional battle kind.
 *
 * A prize key pays once: a win over a key already paid pays nothing, so a defeated trainer
 * (or a championship battle fought again after a stage reset) cannot be farmed. Losing such
 * a battle costs what it would have paid, which is then nothing (`LOSS_COSTS_PAID_PRIZE`).
 */
import type { BattleKind } from '../../contracts/battle';
import type { TrainerId } from '../../contracts/ids';
import type { TrainerRole } from '../../contracts/trainer';
import { lossPenalty, type PrizeCtx, prizeFor } from './prizes';
import { credit, debit, markPaid, type WalletState, wasPaid } from './wallet';

/** One settled trainer battle, as T19 reports it. */
export interface BattleSettledOutcome {
  readonly trainerId: TrainerId;
  readonly role: TrainerRole;
  readonly won: boolean;
  /**
   * The once-only key for this prize. World trainers use their trainer id; a championship
   * battle uses a key per region, stage and battle, so a regenerated opponent does not pay
   * twice. Empty: the trainer id.
   */
  readonly prizeKey: string;
  /** Wild and facility battles never move money; absent means a trainer battle. */
  readonly kind?: BattleKind;
}

/** Battle kinds that never pay and never cost: wild battles (M6) and repeatable facility battles. */
export const UNPAID_BATTLE_KINDS: readonly BattleKind[] = ['wild', 'facility'];

/**
 * Whether losing a battle whose prize was already paid still costs the nominal prize.
 * False: it costs what a win would pay now, which is nothing (the literal M6 rule).
 */
export const LOSS_COSTS_PAID_PRIZE = false;

export type SettlementReason = 'prize' | 'alreadyPaid' | 'penalty' | 'unpaidKind';

export interface Settlement {
  readonly wallet: WalletState;
  /** The change in marks: positive on a paid win, negative or 0 on a loss. */
  readonly delta: number;
  /** The prize at stake in this battle (what a win would have paid). */
  readonly atStake: number;
  readonly reason: SettlementReason;
}

/** The key a settlement records. */
export function prizeKeyOf(o: Pick<BattleSettledOutcome, 'trainerId' | 'prizeKey'>): string {
  return o.prizeKey || o.trainerId;
}

/** The marks a battle puts at stake right now: its prize, or 0 if already paid or unpaid. */
export function prizeAtStake(wallet: WalletState, o: BattleSettledOutcome, ctx: PrizeCtx): number {
  if (o.kind !== undefined && UNPAID_BATTLE_KINDS.includes(o.kind)) return 0;
  if (wasPaid(wallet, prizeKeyOf(o))) return 0;
  return prizeFor(o, ctx);
}

export function settleBattle(wallet: WalletState, o: BattleSettledOutcome, ctx: PrizeCtx): Settlement {
  if (o.kind !== undefined && UNPAID_BATTLE_KINDS.includes(o.kind))
    return { wallet, delta: 0, atStake: 0, reason: 'unpaidKind' };
  const key = prizeKeyOf(o);
  const paid = wasPaid(wallet, key);
  const atStake = paid ? 0 : prizeFor(o, ctx);
  if (o.won) {
    if (paid) return { wallet, delta: 0, atStake, reason: 'alreadyPaid' };
    return { wallet: markPaid(credit(wallet, atStake), key), delta: atStake, atStake, reason: 'prize' };
  }
  const cost = paid && LOSS_COSTS_PAID_PRIZE ? lossPenalty(o, ctx) : atStake;
  const { wallet: after, taken } = debit(wallet, cost);
  return { wallet: after, delta: taken === 0 ? 0 : -taken, atStake, reason: 'penalty' };
}
