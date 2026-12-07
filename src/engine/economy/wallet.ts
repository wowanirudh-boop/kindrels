/**
 * The wallet (owner answer M6): one currency, a whole number of marks, never negative.
 * It also keeps the prize keys already paid, so a defeated trainer pays once (championship
 * battles can be fought again after a stage reset). Every function returns a new wallet.
 */
import { STARTING_MARKS } from '../../../content/economy/prices';

/** Money never goes below this (the integrator's reading of M6). */
export const LOSS_FLOOR = 0;
/** The most marks a wallet holds; income above it is lost. Keeps the display to eight digits. */
export const MAX_MARKS = 99_999_999;

export interface WalletState {
  /** The balance in marks: an integer in LOSS_FLOOR..MAX_MARKS. */
  readonly marks: number;
  /** Prize keys already paid, sorted, without repeats. */
  readonly paid: readonly string[];
}

function checkAmount(n: number): void {
  if (!Number.isInteger(n) || n < 0)
    throw new RangeError(`an amount of marks must be a whole number ≥ 0, got ${n}`);
}

export function newWallet(marks: number = STARTING_MARKS): WalletState {
  checkAmount(marks);
  return { marks: Math.min(marks, MAX_MARKS), paid: [] };
}

/** Adds marks (capped at MAX_MARKS). */
export function credit(w: WalletState, amount: number): WalletState {
  checkAmount(amount);
  return { ...w, marks: Math.min(MAX_MARKS, w.marks + amount) };
}

/** Takes up to `amount`; the balance stops at LOSS_FLOOR. Returns what was actually taken. */
export function debit(w: WalletState, amount: number): { wallet: WalletState; taken: number } {
  checkAmount(amount);
  const marks = Math.max(LOSS_FLOOR, w.marks - amount);
  return { wallet: { ...w, marks }, taken: w.marks - marks };
}

export function canAfford(w: WalletState, amount: number): boolean {
  checkAmount(amount);
  return w.marks >= amount;
}

/** Pays exactly `amount` for a purchase, or returns null when the wallet holds less. */
export function spend(w: WalletState, amount: number): WalletState | null {
  return canAfford(w, amount) ? { ...w, marks: w.marks - amount } : null;
}

export function wasPaid(w: WalletState, prizeKey: string): boolean {
  return w.paid.includes(prizeKey);
}

/** Records a prize key as paid. */
export function markPaid(w: WalletState, prizeKey: string): WalletState {
  if (!prizeKey) throw new RangeError('a prize key must not be empty');
  if (wasPaid(w, prizeKey)) return w;
  return { ...w, paid: [...w.paid, prizeKey].sort() };
}

export function isWalletState(x: unknown): x is WalletState {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return false;
  const w = x as Record<string, unknown>;
  if (typeof w.marks !== 'number' || !Number.isInteger(w.marks)) return false;
  if (w.marks < LOSS_FLOOR || w.marks > MAX_MARKS) return false;
  if (!Array.isArray(w.paid)) return false;
  for (let i = 0; i < w.paid.length; i++) {
    const p = w.paid[i];
    if (typeof p !== 'string' || p.length === 0) return false;
    if (i > 0 && !(String(w.paid[i - 1]) < p)) return false;
  }
  return true;
}
