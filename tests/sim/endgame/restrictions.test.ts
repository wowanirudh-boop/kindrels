/**
 * Restricted battles and the endgame rules modules (track ENDGAME): the engine's
 * `restrictSetup` (moves, combos, Calls, items), a facility's entry rule and endurance carry,
 * and the trials' win check, record and opening order.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import { FACILITIES, LANTERN_ARCHIVE, LONG_ROAD } from '../../../content/endgame/facilities';
import { TOURNAMENTS } from '../../../content/endgame/tournaments';
import { TRIALS } from '../../../content/endgame/trials';
import type { BattleResult, BattleSetup, KindrelBattleReport } from '../../../src/contracts/battle';
import type { FamilyId, KindrelUid, MoveId, TypeId } from '../../../src/contracts/ids';
import { restrictSetup } from '../../../src/engine/battle/features/restrictions';
import {
  carryAfterBattle,
  checkEntry,
  enterFacility,
  initFacilityRecord,
  initTrialsRecord,
  isEndgameState,
  judgeTrial,
  recordTrial,
  trialOpen,
} from '../../../src/engine/endgame';

const moves = [...CONTENT.moves.values()];
const attack = (min: number, max: number) =>
  moves.find((m) => m.power >= min && m.power <= max) as (typeof moves)[0];
const status = moves.find((m) => m.category === 'status') as (typeof moves)[0];
const strong = attack(100, 200);
const weak = attack(30, 60);
const mid = moves.find(
  (m) => m.power > weak.power && m.power <= 80 && m.category !== 'status',
) as (typeof moves)[0];

function kindrel(uid: string, ids: MoveId[]) {
  return {
    uid: uid as KindrelUid,
    formId: 'x' as never,
    level: 50,
    types: ['fire' as TypeId],
    stats: { hp: 100, atk: 50, def: 50, spa: 50, spd: 50, spe: 50 },
    hp: 100,
    status: null,
    stamina: 50,
    staminaMax: 50,
    moves: ids.map((moveId) => ({ moveId })),
    combos: [
      {
        comboId: 'c' as never,
        name: 'C',
        components: [ids[0], ids[1]] as [MoveId, MoveId],
        tier: 1 as const,
        masteryPts: 0,
      },
    ],
    talents: [],
    expertise: {},
  };
}

function setup(rest: BattleSetup['rules']['restriction']): BattleSetup {
  const side = (u: string, ids: MoveId[]) => ({
    roster: [kindrel(u, ids)],
    controllers: [u],
    callIds: ['rally' as never],
    items: { 'mending-salve': 2 } as never,
  });
  return {
    kind: 'facility',
    format: 'singles',
    seed: 1,
    sides: [side('a', [strong.id, weak.id, status.id]), side('b', [strong.id, mid.id])],
    environment: { weather: 'clear' },
    rules: {
      turnLimit: 150,
      canRun: false,
      canCapture: false,
      itemPolicy: { kind: 'capped', perBattle: 2 },
      cp: { start: 2, max: 5, regenEveryTurns: 2, onFaint: 1, maxCallsPerTurn: 1 },
      teamPreview: false,
      actionsPerTurn: 1,
      objective: { kind: 'defeatAll' },
      carryStamina: false,
      ...(rest ? { restriction: rest } : {}),
    },
  };
}

describe('restricted battles (engine)', () => {
  it('leaves an unrestricted setup as it is', () => {
    const s = setup(undefined);
    expect(restrictSetup(s, CONTENT)).toBe(s);
  });

  it('seals moves above the power cap, and the combos that use them, on both sides', () => {
    const r = restrictSetup(setup({ id: 'cap', label: 'cap', maxMovePower: 80 }), CONTENT);
    const a = r.sides[0].roster[0];
    expect(a?.moves.map((m) => m.moveId)).toEqual([weak.id, status.id]);
    expect(a?.combos).toEqual([]);
    expect(r.sides[1].roster[0]?.moves.map((m) => m.moveId)).toEqual([mid.id]);
  });

  it('keeps the weakest attack when every attack would be sealed', () => {
    const r = restrictSetup(setup({ id: 'tiny', label: 'tiny', maxMovePower: 1 }), CONTENT);
    expect(r.sides[0].roster[0]?.moves.map((m) => m.moveId)).toEqual([status.id, weak.id]);
    expect(r.sides[1].roster[0]?.moves.map((m) => m.moveId)).toEqual([mid.id]);
  });

  it('removes combos, Calls and items when told to; applying twice changes nothing more', () => {
    const rule = { id: 'bare', label: 'bare', noCombos: true, noCalls: true, noItems: true };
    const r = restrictSetup(setup(rule), CONTENT);
    for (const side of r.sides) {
      expect(side.callIds).toEqual([]);
      expect(side.items).toBeUndefined();
      expect(side.roster[0]?.combos).toEqual([]);
    }
    expect(r.rules.itemPolicy).toEqual({ kind: 'none' });
    expect(restrictSetup(r, CONTENT)).toEqual(r);
  });

  it('keeps only the categories a rule names', () => {
    const r = restrictSetup(setup({ id: 'cat', label: 'cat', categories: ['status'] }), CONTENT);
    // Status kept; the weakest attack stays so the Kindrel can still fight.
    expect(r.sides[0].roster[0]?.moves.map((m) => m.moveId)).toEqual([status.id, weak.id]);
  });
});

describe('facility rules (engine)', () => {
  const e = (uid: string, types: string[]) => ({
    uid,
    familyId: uid as FamilyId,
    legendary: false,
    level: 400,
    types: types as TypeId[],
  });

  it('rewards never re-award a campaign manual (integrator ruling, ECON): only endgame-only manuals', () => {
    const rewards = [
      ...FACILITIES.flatMap((f) => f.rewards.map((r) => r.itemId as string)),
      ...TRIALS.map((t) => t.reward.itemId as string),
      ...TOURNAMENTS.flatMap((t) => t.rewards.map((r) => r.itemId as string)),
    ];
    const manuals = new Set(rewards.filter((id) => id.startsWith('manual-')));
    expect([...manuals].sort()).toEqual([
      'manual-canopy-beam',
      'manual-radiant-mend',
      'manual-wildwood-rite',
    ]);
    for (const id of rewards) expect(CONTENT.items.has(id as never), id).toBe(true);
  });

  it('the Lantern Archive takes only entrants that share a type', () => {
    expect(
      checkEntry(LANTERN_ARCHIVE, [e('a', ['fire']), e('b', ['fire', 'air']), e('c', ['air'])]).map(
        (i) => i.code,
      ),
    ).toEqual(['entryRule']);
    expect(
      checkEntry(LANTERN_ARCHIVE, [e('a', ['fire']), e('b', ['fire', 'air']), e('c', ['fire', 'water'])]),
    ).toEqual([]);
  });

  it('every facility is distinct, names a style, and has increasing rewards', () => {
    expect(new Set(FACILITIES.map((f) => f.id)).size).toBe(FACILITIES.length);
    expect(new Set(FACILITIES.map((f) => f.style?.kind)).size).toBeGreaterThanOrEqual(7);
    for (const f of FACILITIES) {
      const s = f.rewards.map((r) => r.streak);
      expect([...s].sort((a, b) => a - b)).toEqual(s);
      for (const r of f.rewards) expect(CONTENT.items.has(r.itemId)).toBe(true);
    }
  });

  it('the Long Road carries HP, status and stamina inside a set and drops them at its end', () => {
    const entry = [e('a', ['fire']), e('b', ['air']), e('c', ['water'])];
    let r = enterFacility(initFacilityRecord(), LONG_ROAD, entry);
    r = { ...r, run: { ...(r.run as NonNullable<typeof r.run>), streak: 1 } };
    const rep = (uid: string, hp: number, fainted = false): KindrelBattleReport => ({
      uid: uid as KindrelUid,
      side: 0,
      actedTurns: 1,
      turnsActive: 1,
      pairs: [],
      moveUses: [],
      comboUses: [],
      kos: 0,
      fainted,
      finalHp: hp,
      finalStatus: fainted ? null : 'burn',
      finalStamina: 25,
    });
    const max = () => ({ hp: 200, stamina: 50 });
    const c = carryAfterBattle(r, LONG_ROAD, [rep('a', 50), rep('b', 0, true)], max);
    expect(c.run?.carry).toEqual({
      a: { hpPm: 250, status: 'burn', staminaPm: 500 },
      b: { hpPm: 0, status: null, staminaPm: 500 },
    });
    const atEnd = { ...c, run: { ...(c.run as NonNullable<typeof c.run>), streak: LONG_ROAD.setLength } };
    expect(carryAfterBattle(atEnd, LONG_ROAD, [rep('a', 50)], max)).toBe(atEnd);
    // A carried run is valid save data.
    expect(isEndgameState({ expeditions: { sites: {}, active: null }, facilities: { 'long-road': c } })).toBe(
      true,
    );
  });
});

describe('grandmaster trials (engine)', () => {
  const [first, second] = TRIALS as [(typeof TRIALS)[0], (typeof TRIALS)[0]];
  const result = (winner: 0 | 1, turns: number, fainted: boolean): BattleResult =>
    ({
      kind: 'facility',
      format: 'singles',
      winner,
      endReason: 'allFainted',
      turns,
      seed: 1,
      commandLog: [],
      replacementLog: [],
      perKindrel: [{ uid: 'x', side: 0, fainted } as unknown as KindrelBattleReport],
      perSide: [
        { callsUsed: [], cpSpent: 0, switches: 0 },
        { callsUsed: [], cpSpent: 0, switches: 0 },
      ],
    }) as BattleResult;

  it('clears only a won battle that meets every condition', () => {
    const noFaints = TRIALS.find((t) => t.conditions.noFaints) as (typeof TRIALS)[0];
    expect(judgeTrial(noFaints, result(0, 5, false)).cleared).toBe(true);
    expect(judgeTrial(noFaints, result(0, 5, true)).cleared).toBe(false);
    expect(judgeTrial(noFaints, result(1, 5, false)).reasons).toContain('The battle was lost.');
    const timed = TRIALS.find((t) => t.conditions.maxTurns !== undefined) as (typeof TRIALS)[0];
    const max = timed.conditions.maxTurns as number;
    expect(judgeTrial(timed, result(0, max, false)).cleared).toBe(true);
    expect(judgeTrial(timed, result(0, max + 1, false)).cleared).toBe(false);
  });

  it('opens in order, records attempts and marks the first clear once', () => {
    let rec = initTrialsRecord();
    expect(trialOpen(first, rec)).toBe(true);
    const gated = TRIALS.find((t) => t.requires === first.id) as (typeof TRIALS)[0];
    expect(trialOpen(gated, rec)).toBe(false);
    const won = { cleared: true, reasons: [] };
    const a = recordTrial(rec, first, won);
    expect(a.firstClear).toBe(true);
    rec = a.record;
    expect(trialOpen(gated, rec)).toBe(true);
    const again = recordTrial(rec, first, won);
    expect(again.firstClear).toBe(false);
    expect(again.record.attempts[first.id]).toBe(2);
    expect(second.id).not.toBe(first.id);
  });

  it('every trial is well formed: known forms and rewards, a chain with no gaps', () => {
    const ids = new Set(TRIALS.map((t) => t.id));
    expect(ids.size).toBe(TRIALS.length);
    for (const t of TRIALS) {
      for (const k of [...t.player, ...t.foe]) expect(CONTENT.forms.has(k.formId)).toBe(true);
      expect(CONTENT.items.has(t.reward.itemId)).toBe(true);
      if (t.requires) expect(ids.has(t.requires)).toBe(true);
      if (t.format === 'singles') expect(t.objective.kind).not.toBe('guard');
    }
    // Every special format is used by at least one trial.
    expect(TRIALS.some((t) => (t.foeActionsPerTurn ?? 1) > 1)).toBe(true);
    expect(TRIALS.some((t) => t.objective.kind === 'survive')).toBe(true);
    expect(TRIALS.some((t) => t.objective.kind === 'guard')).toBe(true);
    expect(TRIALS.some((t) => t.restriction)).toBe(true);
  });
});
