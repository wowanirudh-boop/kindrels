/**
 * The owner's economy rules (M6, 2026-12-07): one currency; no income from wild battles; money
 * never goes below 0; defeated trainers pay once. A lost trainer battle costs the prize it would
 * have paid, capped since owner direction v0.62 (a gentle whiteout): at most `LOSS_FEE_SHARE_PCT`
 * per cent of the wallet and at most `LOSS_FEE_CAP` marks.
 */
import { describe, expect, it } from 'vitest';
import { ROLE_PRIZE_BASE } from '../../../content/economy/prizes';
import { BATTLE_KINDS } from '../../../src/contracts/battle';
import { trainerId } from '../../../src/contracts/ids';
import { DIFFICULTIES, TRAINER_ROLES, type TrainerRole } from '../../../src/contracts/trainer';
import {
  type BattleSettledOutcome,
  credit,
  debit,
  LOSS_FEE_CAP,
  LOSS_FEE_SHARE_PCT,
  LOSS_FLOOR,
  lossFeeCap,
  lossPenalty,
  MAX_MARKS,
  newWallet,
  prizeAtStake,
  prizeFor,
  settleBattle,
  spend,
  UNPAID_BATTLE_KINDS,
  type WalletState,
} from '../../../src/engine/economy';

const KS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const outcome = (
  role: TrainerRole,
  won: boolean,
  more: Partial<BattleSettledOutcome> = {},
): BattleSettledOutcome => ({
  trainerId: trainerId(`${role.toLowerCase()}-one`),
  role,
  won,
  prizeKey: '',
  ...more,
});

describe('economy owner rules (M6)', () => {
  it('has one currency: a wallet holds a single whole balance', () => {
    expect(Object.keys(newWallet(0)).sort()).toEqual(['marks', 'paid']);
  });

  it('pays nothing and costs nothing for wild battles', () => {
    const w = newWallet(500);
    for (const won of [true, false]) {
      const s = settleBattle(w, outcome('route', won, { kind: 'wild' }), { k: 3 });
      expect(s).toMatchObject({ wallet: w, delta: 0, atStake: 0, reason: 'unpaidKind' });
    }
    expect(UNPAID_BATTLE_KINDS).toContain('wild');
    expect(prizeAtStake(w, outcome('route', true, { kind: 'wild' }), { k: 3 })).toBe(0);
    // Every other battle kind with a trainer pays.
    for (const kind of BATTLE_KINDS.filter((x) => !UNPAID_BATTLE_KINDS.includes(x)))
      expect(settleBattle(w, outcome('route', true, { kind }), { k: 0 }).delta, kind).toBeGreaterThan(0);
  });

  it('prices every role, and the loss penalty equals the prize for every role, k and difficulty', () => {
    for (const role of TRAINER_ROLES) {
      expect(ROLE_PRIZE_BASE[role], role).toBeGreaterThan(0);
      for (const k of KS)
        for (const difficulty of DIFFICULTIES) {
          const p = prizeFor({ role }, { k, difficulty });
          expect(Number.isInteger(p) && p > 0, `${role} k${k}`).toBe(true);
          expect(lossPenalty({ role }, { k, difficulty })).toBe(p);
          // A loss costs the prize a win would have paid, but never more than the cap (v0.62).
          const rich = newWallet(MAX_MARKS);
          const win = settleBattle(rich, outcome(role, true), { k, difficulty });
          const loss = settleBattle(rich, outcome(role, false), { k, difficulty });
          expect(win.delta).toBe(p);
          expect(loss.delta).toBe(-Math.min(p, lossFeeCap(rich)));
          expect(loss.atStake).toBe(win.atStake);
        }
    }
  });

  it('does not change prizes with difficulty', () => {
    for (const role of TRAINER_ROLES)
      for (const k of KS) {
        const prizes = DIFFICULTIES.map((difficulty) => prizeFor({ role }, { k, difficulty }));
        expect(new Set(prizes).size, `${role} k${k}`).toBe(1);
      }
  });

  it('grows prizes with k and with the weight of the battle', () => {
    for (const role of TRAINER_ROLES)
      for (const k of KS.slice(1))
        expect(prizeFor({ role }, { k })).toBeGreaterThan(prizeFor({ role }, { k: k - 1 }));
    const at = (role: TrainerRole) => prizeFor({ role }, { k: 0 });
    expect(at('hallMaster')).toBeGreaterThan(at('route'));
    expect(at('champion')).toBeGreaterThan(at('councillor'));
    expect(at('councillor')).toBeGreaterThan(at('entrantS'));
  });

  it('keeps a whiteout gentle: a small share of the wallet, capped (owner direction v0.62)', () => {
    expect(LOSS_FEE_CAP).toBe(200);
    expect(LOSS_FEE_SHARE_PCT).toBe(10);
    // The champion's prize is in the thousands; a loss costs at most the cap.
    const rich = settleBattle(newWallet(50_000), outcome('champion', false), { k: 8 });
    expect(rich.delta).toBe(-200);
    // A starting wallet (1000 marks) loses at most a tenth of it.
    expect(settleBattle(newWallet(1000), outcome('hallMaster', false), { k: 0 }).delta).toBe(-100);
    // A route loss never costs more than the route's prize.
    const route = prizeFor({ role: 'route' }, { k: 0 });
    expect(settleBattle(newWallet(MAX_MARKS), outcome('route', false), { k: 0 }).delta).toBe(
      -Math.min(route, 200),
    );
  });

  it('never takes money below 0', () => {
    expect(LOSS_FLOOR).toBe(0);
    const poor = newWallet(50);
    const s = settleBattle(poor, outcome('champion', false), { k: 8 });
    expect(s.wallet.marks).toBe(45);
    expect(s.delta).toBe(-5);
    expect(s.atStake).toBe(prizeFor({ role: 'champion' }, { k: 8 }));
    const broke = settleBattle(newWallet(0), outcome('champion', false), { k: 8 });
    expect(broke.wallet.marks).toBe(0);
    expect(broke.delta).toBe(0);
    expect(debit(newWallet(0), 10)).toEqual({ wallet: newWallet(0), taken: 0 });
    expect(spend(newWallet(99), 100)).toBeNull();
    expect(() => credit(newWallet(0), -1)).toThrow(RangeError);
    expect(() => debit(newWallet(0), 1.5)).toThrow(RangeError);
  });

  it('keeps the balance in range over a long random run of settlements', () => {
    let w: WalletState = newWallet();
    let seed = 7;
    const next = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed;
    };
    for (let i = 0; i < 2000; i++) {
      const role = TRAINER_ROLES[next() % TRAINER_ROLES.length] as TrainerRole;
      const o = outcome(role, next() % 3 !== 0, { prizeKey: `battle-${next() % 300}` });
      w = settleBattle(w, o, { k: next() % 9 }).wallet;
      expect(Number.isInteger(w.marks) && w.marks >= 0 && w.marks <= MAX_MARKS).toBe(true);
    }
  });

  it('pays a defeated trainer once; a stage replay cannot be farmed', () => {
    const ctx = { k: 4 };
    const first = settleBattle(newWallet(0), outcome('hallMaster', true), ctx);
    expect(first.reason).toBe('prize');
    expect(first.wallet.paid).toEqual(['hallmaster-one']);
    const second = settleBattle(first.wallet, outcome('hallMaster', true), ctx);
    expect(second).toMatchObject({ delta: 0, atStake: 0, reason: 'alreadyPaid' });
    expect(second.wallet).toBe(first.wallet);

    // High Council: win two, lose the third, the stage resets; replays pay nothing.
    const council = (i: number, won: boolean) =>
      outcome('councillor', won, {
        trainerId: trainerId(`councillor-${i}`),
        prizeKey: `tidewater-council-${i}`,
      });
    const p = prizeFor({ role: 'councillor' }, ctx);
    // Each loss costs the capped fee (v0.62), not the prize.
    const fee = Math.min(p, LOSS_FEE_CAP ?? p);
    let w = newWallet(30_000);
    w = settleBattle(w, council(0, true), ctx).wallet;
    w = settleBattle(w, council(1, true), ctx).wallet;
    w = settleBattle(w, council(2, false), ctx).wallet;
    expect(w.marks).toBe(30_000 + 2 * p - fee);
    for (let round = 0; round < 5; round++) {
      w = settleBattle(w, council(0, true), ctx).wallet;
      w = settleBattle(w, council(1, true), ctx).wallet;
      w = settleBattle(w, council(2, false), ctx).wallet;
    }
    expect(w.marks).toBe(30_000 + 2 * p - 6 * fee);
    // Losing a battle already paid costs what a win would pay now: nothing.
    const replayLoss = settleBattle(w, council(0, false), ctx);
    expect(replayLoss).toMatchObject({ delta: 0, atStake: 0 });
    // The trainer id is the key when the prize key is empty.
    expect(settleBattle(newWallet(0), outcome('route', true, { prizeKey: 'x-1' }), ctx).wallet.paid).toEqual([
      'x-1',
    ]);
  });

  it('pays nothing in repeatable facility battles', () => {
    const w = newWallet(100);
    expect(settleBattle(w, outcome('entrantS', true, { kind: 'facility' }), { k: 8 }).delta).toBe(0);
    expect(settleBattle(w, outcome('entrantS', false, { kind: 'facility' }), { k: 8 }).delta).toBe(0);
  });

  it('rejects k outside 0..8', () => {
    expect(() => prizeFor({ role: 'route' }, { k: 9 })).toThrow(RangeError);
    expect(() => prizeFor({ role: 'route' }, { k: 1.5 })).toThrow(RangeError);
  });
});
