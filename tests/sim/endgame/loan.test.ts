/**
 * The Loan Ladder (owner decision 2026-12-09, GDD v0.70; track FRONTIER): the one rental
 * format, inside the Horizon Spire. A team loaned from a fixed pool at level 420, four battles,
 * one optional swap after each win; the player's own Kindrels, levels, items and bag never
 * count, and nothing of the loan stays in the save beyond the run and its record.
 */
import { describe, expect, it } from 'vitest';
import { FACILITIES } from '../../../content/endgame/facilities';
import { LOAN_HOST_ID, LOAN_LADDER, LOAN_POOL, LOAN_STREAK } from '../../../content/endgame/rentals';
import { CREST_MANUALS } from '../../../content/items/manual-rewards';
import type { ItemId } from '../../../src/contracts/ids';
import { isEndgameState } from '../../../src/engine/endgame';
import { storageSlice } from '../../../src/engine/progression/kindrel/storageSlice';
import {
  createLateSave,
  ENDGAME_SLICE,
  enterLoan,
  leaveLoan,
  loanOpponent,
  loanOpponentIds,
  loanPoolId,
  loanRecord,
  loanSwapIssues,
  loanSwapOffer,
  loanTeam,
  loanTeamIds,
  prepareLoanBattle,
  reportLoan,
  reportLoanBattle,
  swapLoan,
} from '../../../src/game/endgame';
import { createSliceSaveSystem, type SliceGame } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';
import { simulate } from '../slice/helpers';

const late = (seed = 99) => createLateSave(createSliceSaveSystem(createMemoryStorage()), seed);
const familyOf = (g: SliceGame) => (f: string) => (g.db.forms.get(f as never)?.familyId ?? f) as never;

/** Everything of the save a loan must leave alone. */
const snapshot = (g: SliceGame) => ({
  party: structuredClone(g.party()),
  storage: structuredClone(g.system.handle(g.save, storageSlice).get()),
  marks: g.marks(),
});

describe('the loan pool and the format', () => {
  const g = late();

  it('holds fully evolved, non-legendary Kindrels of distinct families, one per first type', () => {
    const forms = LOAN_POOL.map((k) => g.db.forms.get(k.formId));
    expect(forms.every((f) => f !== undefined)).toBe(true);
    expect(new Set(LOAN_POOL.map((k) => k.id)).size).toBe(LOAN_POOL.length);
    expect(forms.some((f) => f?.legendary)).toBe(false);
    expect(forms.every((f) => f?.final)).toBe(true);
    expect(new Set(forms.map((f) => f?.familyId)).size).toBe(LOAN_POOL.length);
    expect(new Set(forms.map((f) => f?.types[0])).size).toBe(LOAN_POOL.length);
  });

  it('is one short format in one facility, not a new venue', () => {
    expect(LOAN_HOST_ID).toBe('horizon-spire');
    expect(FACILITIES.map((f) => f.id)).not.toContain(LOAN_LADDER.id);
    expect(FACILITIES).toHaveLength(8);
    expect(LOAN_STREAK).toBeGreaterThanOrEqual(3);
    expect(LOAN_STREAK).toBeLessThanOrEqual(5);
    expect(LOAN_LADDER.setLength).toBe(LOAN_STREAK);
    expect(LOAN_LADDER.levelRule).toEqual({ kind: 'fixed', level: 420 });
  });

  it('rewards are items the facilities may give: never a manual, never a crest manual', () => {
    for (const r of LOAN_LADDER.rewards) {
      expect(g.db.items.get(r.itemId)?.kind, r.itemId).not.toBe('manual');
      expect(CREST_MANUALS as readonly string[]).not.toContain(r.itemId);
      expect(r.streak).toBeLessThanOrEqual(LOAN_STREAK);
    }
  });

  it('draws are fixed by the seed: a team per run, an opponent per battle, distinct families', () => {
    const f = familyOf(g);
    const a = loanTeamIds(99, 1, f);
    expect(loanTeamIds(99, 1, f)).toEqual(a);
    expect(a).toHaveLength(3);
    const runs = new Set([1, 2, 3, 4, 5].map((n) => loanTeamIds(99, n, f).join()));
    expect(runs.size).toBeGreaterThan(1);
    const o = loanOpponentIds(99, 1, 0, f);
    expect(loanOpponentIds(99, 1, 0, f)).toEqual(o);
    expect(new Set(o).size).toBe(3);
    expect(loanOpponentIds(99, 1, 1, f)).not.toEqual(o);
  });
});

describe('a Loan Ladder run', () => {
  it('fights with loaned Kindrels at 420, no bag, no classes; the save keeps none of them', () => {
    const g = late();
    const before = snapshot(g);
    enterLoan(g);
    const team = loanTeam(g);
    expect(team).toHaveLength(3);
    const b = prepareLoanBattle(g);
    expect(b.request.kind).toBe('facility');
    const mine = b.setup.sides[0];
    expect(mine.roster.map((k) => k.formId)).toEqual(team?.map((k) => k.formId));
    expect(mine.roster.every((k) => k.level === 420 && k.uid.startsWith('loan-'))).toBe(true);
    const own = new Set(g.party().map((k) => k.uid as string));
    expect(mine.roster.some((k) => own.has(k.uid))).toBe(false);
    expect(Object.keys(mine.items ?? {})).toEqual([]);
    expect(mine.classId).toBeUndefined();
    expect(b.setup.sides[1].roster.every((k) => k.level === 420)).toBe(true);
    const items0 = g.items();
    const r = reportLoanBattle(g, b, simulate(b));
    expect(r.report.outcome.kind).toBe('facility');
    expect(snapshot(g)).toEqual(before);
    // The bag changes only by a reward.
    const gained = Object.fromEntries(r.rewards.map((x) => [x.itemId, (items0[x.itemId] ?? 0) + x.count]));
    expect(g.items()).toEqual({ ...items0, ...gained });
  });

  it('four wins complete it: rewards once, the run over, a valid save, no money', () => {
    const g = late();
    const before = snapshot(g);
    const first = LOAN_LADDER.rewards[0]?.itemId as ItemId;
    const have0 = g.items()[first] ?? 0;
    for (let run = 0; run < 2; run++) {
      enterLoan(g);
      for (let i = 0; i < LOAN_STREAK; i++) {
        const opp = loanOpponent(g);
        if (!opp) throw new Error('no opponent');
        expect(opp.battle).toBe(i);
        const r = reportLoan(g, opp, true);
        expect(r.completed).toBe(i === LOAN_STREAK - 1);
        if (run === 1) expect(r.rewards).toEqual([]);
      }
      expect(loanRecord(g).run).toBeNull();
    }
    const rec = loanRecord(g);
    expect(rec).toMatchObject({ runs: 2, bestStreak: LOAN_STREAK, totalWins: 2 * LOAN_STREAK });
    expect(rec.claimed).toEqual(LOAN_LADDER.rewards.map((x) => x.streak));
    expect(g.items()[first]).toBe(have0 + 1);
    expect(snapshot(g)).toEqual(before);
    expect(isEndgameState(g.system.handle(g.save, ENDGAME_SLICE).get())).toBe(true);
  });

  it('a loss ends the run; the next run draws a new team', () => {
    const g = late();
    enterLoan(g);
    const team1 = loanRecord(g).run?.entry;
    reportLoan(g, loanOpponent(g) as never, false);
    expect(loanRecord(g).run).toBeNull();
    enterLoan(g);
    const rec = loanRecord(g);
    expect(rec.runs).toBe(2);
    expect(rec.run?.entry).toEqual(loanTeamIds(g.save.seed, 2, familyOf(g)));
    expect(rec.run?.entry).not.toEqual(team1);
  });

  it('leaving before the first battle keeps the team; after a win it ends the run', () => {
    const g = late();
    enterLoan(g);
    const entry = loanRecord(g).run?.entry;
    leaveLoan(g);
    expect(loanRecord(g).run?.suspended).toBe(true);
    enterLoan(g);
    expect(loanRecord(g).run?.entry).toEqual(entry);
    expect(loanRecord(g).runs).toBe(1);
    reportLoan(g, loanOpponent(g) as never, true);
    leaveLoan(g);
    expect(loanRecord(g)).toMatchObject({ run: null, bestStreak: 1 });
  });
});

describe('the swap', () => {
  it('after a win: one of the beaten team for one loaned Kindrel, once, families distinct', () => {
    const g = late();
    const fam = familyOf(g);
    const formOf = (id: string) => LOAN_POOL.find((k) => k.id === loanPoolId(id))?.formId as string;
    enterLoan(g);
    expect(loanSwapOffer(g)).toBeNull();
    const opp = loanOpponent(g);
    if (!opp) throw new Error('no opponent');
    reportLoan(g, opp, true);
    expect(loanSwapOffer(g)).toEqual({ battle: 0, members: opp.members });
    const entry = loanRecord(g).run?.entry ?? [];
    // A member not on the beaten team is refused.
    const outsider = LOAN_POOL.find((k) => !opp.members.includes(k.id))?.id as string;
    expect(loanSwapIssues(g, 0, outsider)).toBe('That Kindrel was not on the team you beat.');
    // A beaten member of a family the team lacks, given for slot 0 (the pool's families are
    // all distinct, so any member not already on the team will do).
    const take = opp.members.find((m) => !entry.includes(m)) as string;
    expect(fam(formOf(take))).not.toBe(fam(formOf(entry[1] as string)));
    expect(loanSwapIssues(g, 0, take)).toEqual([]);
    swapLoan(g, 0, take);
    expect(loanRecord(g).run?.entry).toEqual([`${take}@0`, ...entry.slice(1)]);
    expect(loanSwapOffer(g)).toBeNull();
    expect(() => swapLoan(g, 1, take)).toThrow();
    // The next battle fields the swapped-in Kindrel; the next win offers a swap again.
    const b = prepareLoanBattle(g);
    expect(b.setup.sides[0].roster[0]?.formId).toBe(formOf(take));
    reportLoan(g, b.opponent, true);
    expect(loanSwapOffer(g)?.battle).toBe(1);
  });

  it('never offers a beaten Kindrel whose family the team already has, even for its own slot', () => {
    for (let seed = 1; seed < 60; seed++) {
      const g = late(seed);
      enterLoan(g);
      const opp = loanOpponent(g);
      if (!opp) throw new Error('no opponent');
      const entry = loanRecord(g).run?.entry ?? [];
      const dup = opp.members.find((m) => entry.includes(m));
      if (!dup) continue;
      reportLoan(g, opp, true);
      const offered = loanSwapOffer(g)?.members ?? [];
      expect(offered).not.toContain(dup);
      expect(offered).toEqual(opp.members.filter((m) => !entry.includes(m)));
      for (let i = 0; i < entry.length; i++)
        expect(loanSwapIssues(g, i, dup)).toBe('Your loaned team already has that family.');
      return;
    }
    throw new Error('no seed drew a shared Kindrel');
  });
});
