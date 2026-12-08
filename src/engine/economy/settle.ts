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

/**
 * Money levers prepared in track curve1 (after five blind playtests ended in money dead ends),
 * OFF by default: they would reverse parts of owner answer M6, which is the owner's (or the
 * integrator's provisional) call. Set them to switch on:
 * - `LOSS_FEE_CAP`: a lost battle costs its prize but at most `LOSS_FEE_SHARE_PCT` of the
 *   wallet and at most this many marks (null: the full prize, M6);
 * - `WILD_WIN_MARKS`: a won wild battle pays this, scaled by region like prizes, rounded down to
 *   10 (0: wild battles pay nothing, M6).
 */
export const LOSS_FEE_SHARE_PCT = 10;
// Switched on by owner direction v0.62 (track WD-CORE): a gentle whiteout, a small capped fee.
export const LOSS_FEE_CAP: number | null = 200;
export const WILD_WIN_MARKS: number = 0;

/** Battle kinds that never move money: facility battles, and wild ones unless `WILD_WIN_MARKS`. */
export const UNPAID_BATTLE_KINDS: readonly BattleKind[] =
  WILD_WIN_MARKS > 0 ? ['facility'] : ['wild', 'facility'];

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
  if (o.kind !== undefined && (UNPAID_BATTLE_KINDS.includes(o.kind) || o.kind === 'wild')) return 0;
  if (wasPaid(wallet, prizeKeyOf(o))) return 0;
  return prizeFor(o, ctx);
}

/** What a loss costs at most, given the wallet (see `LOSS_FEE_CAP`). */
export function lossFeeCap(wallet: WalletState): number {
  if (LOSS_FEE_CAP === null) return Number.POSITIVE_INFINITY;
  return Math.min(LOSS_FEE_CAP, Math.floor((wallet.marks * LOSS_FEE_SHARE_PCT) / 100));
}

/** A won wild battle's pay at this k: `WILD_WIN_MARKS` scaled like a route prize, rounded down to 10. */
export function wildWinMarks(ctx: PrizeCtx): number {
  const ref = prizeFor({ role: 'route' }, { k: 0 });
  return Math.floor((WILD_WIN_MARKS * prizeFor({ role: 'route' }, ctx)) / ref / 10) * 10;
}

export function settleBattle(wallet: WalletState, o: BattleSettledOutcome, ctx: PrizeCtx): Settlement {
  if (o.kind !== undefined && UNPAID_BATTLE_KINDS.includes(o.kind))
    return { wallet, delta: 0, atStake: 0, reason: 'unpaidKind' };
  if (o.kind === 'wild') {
    const pay = o.won ? wildWinMarks(ctx) : 0;
    if (pay <= 0) return { wallet, delta: 0, atStake: 0, reason: 'unpaidKind' };
    return { wallet: credit(wallet, pay), delta: pay, atStake: pay, reason: 'prize' };
  }
  const key = prizeKeyOf(o);
  const paid = wasPaid(wallet, key);
  const atStake = paid ? 0 : prizeFor(o, ctx);
  if (o.won) {
    if (paid) return { wallet, delta: 0, atStake, reason: 'alreadyPaid' };
    return { wallet: markPaid(credit(wallet, atStake), key), delta: atStake, atStake, reason: 'prize' };
  }
  const cost = Math.min(paid && LOSS_COSTS_PAID_PRIZE ? lossPenalty(o, ctx) : atStake, lossFeeCap(wallet));
  const { wallet: after, taken } = debit(wallet, cost);
  return { wallet: after, delta: taken === 0 ? 0 : -taken, atStake, reason: 'penalty' };
}
