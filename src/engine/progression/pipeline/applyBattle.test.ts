import { describe, expect, it } from 'vitest';
import type { BattleResult, KindrelBattleReport } from '../../../contracts/battle';
import type { Kindrel } from '../../../contracts/kindrel';
import { hasMetForm } from '../history/history';
import { createKindrel, formOf, maxHpOf } from '../kindrel/create';
import { F, lifecycleDb, M, testCapture, uid } from '../kindrel/lifecycle.fixture';
import { ACTIVE_XP_SHARE, xpReward } from '../xp/xp';
import { applyBattle, isParticipant } from './applyBattle';

const db = lifecycleDb();
const FOE = uid(90);

function seed(n: number, level: number): Kindrel {
  return createKindrel({ uid: uid(n), formId: F.seed, level, capture: testCapture(F.seed, level) }, db);
}

function report(patch: Partial<KindrelBattleReport> & Pick<KindrelBattleReport, 'uid'>): KindrelBattleReport {
  return {
    side: 0,
    actedTurns: 0,
    turnsActive: 0,
    pairs: [],
    moveUses: [],
    comboUses: [],
    kos: 0,
    fainted: false,
    finalHp: 20,
    finalStatus: null,
    finalStamina: 50,
    ...patch,
  };
}

const pairWithFoe = (level: number) => ({
  foeUid: FOE,
  foeFormId: F.kite,
  foeTypes: ['fire', 'air'] as const,
  foeLevel: level,
  dealt: 30,
  taken: 12,
  turnsFaced: 3,
});

/** A trainer battle: party member 1 fights and wins against a level-`foeLevel` Fire/Air foe; 2 sits in the roster. */
function result(
  foeLevel: number,
  patch: Partial<BattleResult> = {},
  a: Partial<KindrelBattleReport> = {},
): BattleResult {
  return {
    kind: 'trainer',
    format: 'singles',
    winner: 0,
    endReason: 'allFainted',
    turns: 3,
    seed: 1,
    commandLog: [],
    replacementLog: [],
    perKindrel: [
      report({
        uid: uid(1),
        actedTurns: 3,
        turnsActive: 3,
        pairs: [pairWithFoe(foeLevel)],
        moveUses: [
          { moveId: M.tackle, targetLevel: foeLevel },
          { moveId: M.tackle, targetLevel: foeLevel },
          { moveId: M.leaf, targetLevel: foeLevel },
        ],
        kos: 1,
        finalHp: 15,
        finalStatus: 'burn',
        ...a,
      }),
      report({ uid: uid(2), finalHp: 33 }),
      report({ uid: FOE, side: 1, actedTurns: 3, fainted: true, finalHp: 0 }),
    ],
    perSide: [
      { callsUsed: [], cpSpent: 0, switches: 0 },
      { callsUsed: [], cpSpent: 0, switches: 0 },
    ],
    ...patch,
  };
}

const ctx = { side: 0 as const, regionId: 'terrace' as const, gameDay: 12 };

describe('post-battle pipeline (CP6)', () => {
  it('applies XP, EP, expertise, mastery and history from a scripted result', () => {
    const party = [seed(1, 20), seed(2, 20), seed(3, 20)];
    const { party: out, report: rep } = applyBattle(party, result(20), db, ctx);
    const [a, b, c] = out as [Kindrel, Kindrel, Kindrel];
    const full = xpReward({
      recipientLevel: 20,
      foeLevel: 20,
      foeYield: 0.8,
      trainerOwned: true,
      share: ACTIVE_XP_SHARE,
    });
    const bench = xpReward({
      recipientLevel: 20,
      foeLevel: 20,
      foeYield: 0.8,
      trainerOwned: true,
      share: 0.3,
    });
    // Base 60 × yield 0.8 × trainer 1.25 = 60: 36 at the active share 0.6, 18 at the bench's 0.3
    // (v0.70; with v0.12's trainer 1.5 and full share it was 72 and 22).
    expect(full).toBe(36);
    expect(bench).toBe(18);
    expect(rep.map((r) => [r.participant, r.xp, r.ep])).toEqual([
      [true, full, 4],
      [false, bench, 0],
      [false, bench, 0],
    ]);
    expect(a.xpInLevel).toBe(full);
    expect(a.ep).toBe(4);
    // A first meeting doubles the gain: 8 points against each of the foe's two types.
    expect(a.expertise).toEqual({ fire: 8, air: 8 });
    expect(rep[0]?.expertise).toEqual({ fire: 8, air: 8 });
    expect(a.library.find((l) => l.moveId === M.tackle)?.masteryPts).toBe(2);
    expect(a.library.find((l) => l.moveId === M.leaf)?.masteryPts).toBe(1);
    expect(a.hp).toBe(15);
    expect(a.status).toBe('burn');
    expect(a.history.battles).toEqual({ trainer: { fought: 1, won: 1, lost: 0 } });
    expect(a.history.kosDealt).toBe(1);
    expect(a.history.regionsVisited).toEqual(['terrace']);
    expect(hasMetForm(a.history, 5)).toBe(true);
    // Benched party members: 0.3 of the XP and nothing else.
    for (const k of [b, c]) {
      expect(k.ep).toBe(0);
      expect(k.expertise).toEqual({});
      expect(k.library).toEqual(party[1]?.library);
      expect(k.history.battles).toEqual({});
      expect(k.history.regionsVisited).toEqual(['terrace']);
    }
    expect(b.hp).toBe(33);
    expect(c.hp).toBe(party[2]?.hp);
  });

  it('no longer doubles expertise once the form has been met', () => {
    const once = applyBattle([seed(1, 20)], result(20), db, ctx).party;
    const twice = applyBattle(once, result(20), db, ctx).party[0] as Kindrel;
    // 8 + 4 × (1 − 0.6 × 0.08), rounded to hundredths.
    expect(twice.expertise.fire).toBe(11.81);
  });

  it('levels up, keeps damage taken, and learns level moves into the library', () => {
    // Part-way into level 4 (v0.70's smaller active share alone no longer fills a level-4 bar).
    const k = { ...seed(1, 4), xpInLevel: 60 };
    const { party, report: rep } = applyBattle([k], result(8), db, ctx);
    const out = party[0] as Kindrel;
    expect(out.level).toBeGreaterThan(4);
    expect(rep[0]?.movesLearned).toContain(M.bite);
    expect(out.library.map((l) => l.moveId)).toContain(M.bite);
    const form = formOf(db, F.seed);
    expect(out.hp).toBe(15 + maxHpOf(form, out.level) - maxHpOf(form, 4));
  });

  it('halves EP and expertise for a participant that fainted on the losing side', () => {
    const r = result(20, { winner: 1 }, { fainted: true, finalHp: 0, kos: 0 });
    const out = applyBattle([seed(1, 20)], r, db, ctx);
    const a = out.party[0] as Kindrel;
    expect(a.ep).toBe(2);
    expect(a.expertise).toEqual({ fire: 4, air: 4 });
    expect(a.hp).toBe(0);
    expect(a.history.battles.trainer).toEqual({ fought: 1, won: 0, lost: 1 });
    expect(a.history.kosTaken).toBe(1);
  });

  it('gives nothing for a retreat', () => {
    const r = result(20, { kind: 'wild', endReason: 'run', winner: 'draw' });
    const out = applyBattle([seed(1, 20), seed(2, 20)], r, db, ctx);
    expect(out.report.map((x) => [x.xp, x.ep])).toEqual([
      [0, 0],
      [0, 0],
    ]);
    expect((out.party[0] as Kindrel).expertise).toEqual({});
    expect((out.party[0] as Kindrel).history.battles.wild).toEqual({ fought: 1, won: 0, lost: 0 });
  });

  it('awards XP for a capture and records mastery rank 5 as notable', () => {
    const k = seed(1, 20);
    k.library = k.library.map((l) => (l.moveId === M.tackle ? { ...l, masteryPts: 78.5 } : l));
    const r = result(20, {
      kind: 'wild',
      endReason: 'capture',
      captured: { formId: F.kite, level: 20, orbId: 'fx-orb' as never },
      perKindrel: result(20).perKindrel.slice(0, 2),
    });
    const { party, report: rep } = applyBattle([k], r, db, ctx);
    expect(rep[0]?.xp).toBe(
      xpReward({
        recipientLevel: 20,
        foeLevel: 20,
        foeYield: 0.8,
        trainerOwned: false,
        share: ACTIVE_XP_SHARE,
      }),
    );
    expect(rep[0]?.masteryRanks).toEqual([{ moveId: M.tackle, from: 4, to: 5 }]);
    expect(party[0]?.history.notable.map((n) => n.kind)).toEqual(['rank-5']);
  });

  it('notes the first hall win only once', () => {
    const hall = result(20, { kind: 'hall' });
    const first = applyBattle([seed(1, 20)], hall, db, ctx).party;
    const second = applyBattle(first, hall, db, ctx).party;
    expect(second[0]?.history.notable.map((n) => n.kind)).toEqual(['hall-win']);
    expect(second[0]?.history.battles.hall).toEqual({ fought: 2, won: 2, lost: 0 });
  });

  it('flags a newly available evolution and lets NPC sides use the same path', () => {
    const k = { ...seed(1, 20), ep: 97 };
    const out = applyBattle([k], result(20), db, { ...ctx, evo: { inventory: {} } });
    expect(out.report[0]?.evolutionNowAvailable).toBe(true);
    expect(out.party[0]?.formId).toBe(F.seed);

    const rival = { ...seed(90, 20), formId: F.kite };
    const r = result(20);
    r.perKindrel[2] = {
      ...(r.perKindrel[2] as KindrelBattleReport),
      pairs: [
        { ...pairWithFoe(20), foeUid: uid(1), foeFormId: F.seed, foeTypes: ['grass'], dealt: 12, taken: 30 },
      ],
    };
    const npc = applyBattle([rival], r, db, { ...ctx, side: 1 });
    expect(npc.report[0]?.participant).toBe(true);
    expect(npc.party[0]?.history.battles.trainer).toEqual({ fought: 1, won: 0, lost: 1 });
    // Rivals accrue expertise through the same rules (fainted on the losing side: half).
    expect(npc.party[0]?.expertise).toEqual({ grass: 4 });
  });

  it('defines participation as acting plus damage or a move', () => {
    expect(isParticipant(undefined)).toBe(false);
    expect(
      isParticipant(report({ uid: uid(1), actedTurns: 0, moveUses: [{ moveId: M.leaf, targetLevel: 1 }] })),
    ).toBe(false);
    expect(isParticipant(report({ uid: uid(1), actedTurns: 1 }))).toBe(false);
    expect(
      isParticipant(report({ uid: uid(1), actedTurns: 1, pairs: [{ ...pairWithFoe(5), dealt: 0 }] })),
    ).toBe(true);
  });
});
