/**
 * The party of eight (GDD §17, R10; track gap-party8): the playable party holds eight Kindrels
 * everywhere. A catch fills the party up to eight and then goes to storage; saves made with the
 * old six-member party load unchanged; a party of eight battles with all eight; every benched
 * member of an eight-member party takes the bench share of the XP (v0.12); the hall party and
 * the shell's Team screen use the same eight.
 */
import { describe, expect, test } from 'vitest';
import type { BattleResult, KindrelBattleReport } from '../../../src/contracts/battle';
import type { FormId, ItemId, RegionId } from '../../../src/contracts/ids';
import type { Kindrel } from '../../../src/contracts/kindrel';
import { HALL_PARTY_MAX } from '../../../src/engine/halls';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import {
  F,
  lifecycleDb,
  M,
  testCapture,
  uid,
} from '../../../src/engine/progression/kindrel/lifecycle.fixture';
import { applyBattle } from '../../../src/engine/progression/pipeline/applyBattle';
import { BENCH_XP_SHARE, xpReward } from '../../../src/engine/progression/xp/xp';
import { addToCollection } from '../../../src/game/endgame/battles';
import { createSliceSaveSystem, PLAYER_ID, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { sliceShellModel } from '../../../src/game/slice/shellScreens';
import { decodeParty, encodeParty, PARTY_MAX, PARTY_SLICE } from '../../../src/game/slice/slices';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play, throwOrb, wild, wildRequest } from './helpers';

function newGame(seed = 8) {
  const storage = createMemoryStorage();
  const system = createSliceSaveSystem(storage);
  const g = SliceGame.create(system, seed, { now: () => 1_700_000_000_000 });
  g.chooseStarter(STARTER_FORMS[0] as FormId);
  return { g, system, storage };
}

/** `n` level-5 Dripseeds caught in Tidewater. */
function members(g: SliceGame, n: number, tag = 'm'): Kindrel[] {
  return Array.from({ length: n }, (_, i) =>
    createKindrel(
      {
        uid: g.mintUid(`${tag}:${i}`),
        formId: 'dripseed' as FormId,
        level: 5,
        capture: {
          method: 'beam',
          regionId: 'tidewater' as RegionId,
          gameDay: 0,
          realTime: 0,
          level: 5,
          formId: 'dripseed' as FormId,
          originalTrainer: PLAYER_ID,
        },
      },
      g.db,
    ),
  );
}

/** Catches a level-2 Puffwick with the greedy player and orbs; tries a few battles. */
function catchOne(g: SliceGame) {
  g.setItems({ ...g.items(), ['field-orb' as ItemId]: 40 });
  for (let tries = 0; tries < 8; tries++) {
    g.healAll();
    const p = g.prepare(wildRequest(wild('puffwick', 2)));
    const after = g.afterBattle(p, play(p, throwOrb));
    if (after.end === 'caught') return after;
  }
  throw new Error('no catch in 8 battles');
}

describe('the party of eight', () => {
  test('the party, the hall party and the Team screen all hold eight', () => {
    expect(PARTY_MAX).toBe(8);
    expect(HALL_PARTY_MAX).toBe(PARTY_MAX);
    const { g } = newGame();
    g.setParty([...g.party(), ...members(g, 7)]);
    const model = sliceShellModel(g);
    expect(model.partySize).toBe(8);
    expect(model.state.party).toHaveLength(8);
    expect(model.withdrawProblem()).toBe('The team is full (8).');
  });

  test('a ninth Kindrel never joins the party: setParty keeps the first eight', () => {
    const { g } = newGame();
    g.setParty([...g.party(), ...members(g, 9)]);
    expect(g.party()).toHaveLength(8);
  });

  test('a catch joins the party up to the eighth, then goes to storage', () => {
    const { g } = newGame();
    g.setParty([...g.party(), ...members(g, 6)]);
    expect(g.party()).toHaveLength(7);
    const seventh = catchOne(g);
    expect(seventh.caught?.to).toBe('party');
    expect(g.party()).toHaveLength(8);
    expect(g.party()[7]?.formId).toBe('puffwick');
    expect(g.stored()).toHaveLength(0);

    const ninth = catchOne(g);
    expect(ninth.caught?.to).toBe('storage');
    expect(ninth.lines.join(' ')).toContain('Your party is full, so it went to storage.');
    expect(g.party()).toHaveLength(8);
    expect(g.stored()).toHaveLength(1);
  });

  test('an endgame gift joins a party of seven, and goes to storage from a party of eight', () => {
    const { g } = newGame();
    g.setParty([...g.party(), ...members(g, 6)]);
    const [a, b] = members(g, 2, 'gift');
    expect(addToCollection(g, a as Kindrel)).toBe('party');
    expect(addToCollection(g, b as Kindrel)).toBe('storage');
    expect(g.party()).toHaveLength(8);
    expect(g.stored()).toHaveLength(1);
  });

  test('a party of eight battles with all eight', () => {
    const { g } = newGame();
    g.setParty([...g.party(), ...members(g, 7)]);
    const p = g.prepare(wildRequest(wild('dripseed', 2)));
    expect(p.setup.sides[0].roster).toHaveLength(8);
  });

  test('saves keep the slice at version 1: a six-member save and an eight-member save load unchanged', async () => {
    expect(PARTY_SLICE.version).toBe(1);
    expect(PARTY_SLICE.migrations).toEqual([]);
    for (const n of [6, 8]) {
      const { g, system } = newGame(100 + n);
      g.setParty([...g.party(), ...members(g, n - 1)]);
      const before = g.party();
      await g.saveTo();
      const back = await SliceGame.load(system);
      expect(back?.party()).toEqual(before);
      expect(back?.party()).toHaveLength(n);
    }
  });

  test('validation accepts up to eight and refuses a ninth', () => {
    const { g } = newGame();
    const enc = (n: number) => encodeParty([...g.party(), ...members(g, n - 1)]);
    for (const n of [1, 6, 7, 8]) expect(PARTY_SLICE.validate(enc(n)), `party of ${n}`).toBe(true);
    expect(PARTY_SLICE.validate({ kindrels: [...enc(8).kindrels, enc(1).kindrels[0]] })).toBe(false);
    // A six-member record written before R10 decodes to the same six.
    const six = enc(6);
    expect(encodeParty(decodeParty(six))).toEqual(six);
  });
});

describe('bench XP for seven benched members (v0.12)', () => {
  const db = lifecycleDb();
  const FOE = uid(90);
  const rep = (
    patch: Partial<KindrelBattleReport> & Pick<KindrelBattleReport, 'uid'>,
  ): KindrelBattleReport => ({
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
  });

  test('the active member takes full XP, each of the other seven the bench share, storage none', () => {
    const party = Array.from({ length: 8 }, (_, i) =>
      createKindrel({ uid: uid(i + 1), formId: F.seed, level: 20, capture: testCapture(F.seed, 20) }, db),
    );
    const result: BattleResult = {
      kind: 'trainer',
      format: 'singles',
      winner: 0,
      endReason: 'allFainted',
      turns: 3,
      seed: 1,
      commandLog: [],
      replacementLog: [],
      perKindrel: [
        rep({
          uid: uid(1),
          actedTurns: 3,
          turnsActive: 3,
          pairs: [
            {
              foeUid: FOE,
              foeFormId: F.kite,
              foeTypes: ['fire', 'air'],
              foeLevel: 20,
              dealt: 30,
              taken: 12,
              turnsFaced: 3,
            },
          ],
          moveUses: [{ moveId: M.tackle, targetLevel: 20 }],
          kos: 1,
        }),
        ...party.slice(1).map((k) => rep({ uid: k.uid })),
        rep({ uid: FOE, side: 1, actedTurns: 3, fainted: true, finalHp: 0 }),
      ],
      perSide: [
        { callsUsed: [], cpSpent: 0, switches: 0 },
        { callsUsed: [], cpSpent: 0, switches: 0 },
      ],
    };
    const out = applyBattle(party, result, db, { side: 0, regionId: 'terrace', gameDay: 1 });
    const bench = xpReward({
      recipientLevel: 20,
      foeLevel: 20,
      foeYield: 0.8,
      trainerOwned: true,
      share: BENCH_XP_SHARE,
    });
    expect(bench).toBeGreaterThan(0);
    expect(out.report).toHaveLength(8);
    expect(out.report[0]?.participant).toBe(true);
    // Each benched member's share is its own (not split seven ways), and earns nothing else.
    for (const r of out.report.slice(1)) {
      expect(r.participant).toBe(false);
      expect(r.xp).toBe(bench);
      expect(r.ep).toBe(0);
    }
    expect(out.report[0]?.xp ?? 0).toBeGreaterThan(bench);
  });
});
