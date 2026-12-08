/**
 * The Crown Circuit tournament through the game layer (track ENDGAME; GDD §23 v0.45
 * "facilities and tournaments"): a cup on the World Arena's bracket engine, sixteen entrants,
 * matches round by round, battle copies at level 420 (party and marks untouched), a loss ends
 * the cup with a finish, first-time rewards by finish, forfeiting by leaving, and a cup that a
 * smart player can win.
 */
import { describe, expect, it } from 'vitest';
import { CROWN_CIRCUIT } from '../../../content/endgame/tournaments';
import { createAiAgent } from '../../../src/engine/ai';
import { simulateBattle } from '../../../src/engine/battle/core';
import { cupMatch, isEndgameState, reportCupMatch } from '../../../src/engine/endgame';
import { countOf } from '../../../src/engine/progression/items/inventory';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import { createRng } from '../../../src/engine/rng';
import {
  createLateSave,
  ENDGAME_SLICE,
  enterTournament,
  leaveTournament,
  prepareTournamentBattle,
  reportTournamentBattle,
  tournamentEntryIssue,
  tournamentMatch,
  tournamentRecord,
} from '../../../src/game/endgame';
import { createSliceSaveSystem, type SliceGame } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

const fresh = (seed = 9) => createLateSave(createSliceSaveSystem(createMemoryStorage()), seed);
const entryOf = (g: SliceGame) =>
  g
    .party()
    .slice(0, 3)
    .map((k) => k.uid as string);

describe('the Crown Circuit (ENDGAME)', () => {
  it('draws a sixteen-trainer bracket and plays the first round (player at 420, entrants at 330)', () => {
    const g = fresh();
    expect(tournamentEntryIssue(g, entryOf(g).slice(0, 2))).toMatch(/takes 3/);
    const party0 = g.party();
    const marks0 = g.marks();
    enterTournament(g, entryOf(g));
    const r = tournamentRecord(g);
    expect(r.cup?.bracket.slots).toHaveLength(16);
    expect(r.cup?.entrants).toHaveLength(15);
    expect(tournamentMatch(g)?.label).toBe('r16');
    const b = prepareTournamentBattle(g);
    expect(b.setup.kind).toBe('facility');
    expect(b.setup.sides[0].roster.every((k) => k.level === 420)).toBe(true);
    // The field grows stronger by round: 330 in the round of 16, 420 in the final.
    expect(b.setup.sides[1].roster.every((k) => k.level === CROWN_CIRCUIT.foeLevelByRound?.[0])).toBe(true);
    expect(CROWN_CIRCUIT.foeLevelByRound?.at(-1)).toBe(CROWN_CIRCUIT.level);
    const player = createAiAgent('player', { tier: 4, data: b.data, forms: g.db.forms });
    const res = simulateBattle(b.setup, [player, b.foe()], b.data, {
      createRng,
      features: b.features,
    }).result;
    const rep = reportTournamentBattle(g, b, res);
    if (res.winner === 0) expect(tournamentMatch(g)?.label).toBe('qf');
    else expect(rep.report.finish).toBe(9);
    expect(g.party()).toEqual(party0);
    expect(g.marks()).toBe(marks0);
    expect(isEndgameState(g.system.handle(g.save, ENDGAME_SLICE).get())).toBe(true);
  });

  it('a champion’s run: four wins, the title, every finish reward once', () => {
    const g = fresh();
    enterTournament(g, entryOf(g));
    const before = CROWN_CIRCUIT.rewards.map((x) => countOf(g.items(), x.itemId));
    let rec = tournamentRecord(g);
    const labels: string[] = [];
    for (let i = 0; i < 4; i++) {
      labels.push(cupMatch(rec)?.label as string);
      const out = reportCupMatch(rec, CROWN_CIRCUIT, true, g.save.seed);
      rec = out.record;
      if (i === 3) {
        expect(out.finish).toBe(1);
        expect(out.rewards.map((x) => x.finish)).toEqual([3, 2, 1]);
      }
    }
    expect(labels).toEqual(['r16', 'qf', 'sf', 'final']);
    expect(rec.titles).toBe(1);
    expect(rec.cup).toBeNull();
    expect(before).toHaveLength(3);
  });

  it('a semi-final loser plays for third; leaving forfeits the cup', () => {
    const g = fresh();
    enterTournament(g, entryOf(g));
    let rec = tournamentRecord(g);
    rec = reportCupMatch(rec, CROWN_CIRCUIT, true, g.save.seed).record;
    rec = reportCupMatch(rec, CROWN_CIRCUIT, true, g.save.seed).record;
    rec = reportCupMatch(rec, CROWN_CIRCUIT, false, g.save.seed).record;
    expect(cupMatch(rec)?.label).toBe('third');
    const third = reportCupMatch(rec, CROWN_CIRCUIT, true, g.save.seed);
    expect(third.finish).toBe(3);

    const h = fresh(10);
    enterTournament(h, entryOf(h));
    const left = leaveTournament(h);
    expect(left.report.finish).toBe(9);
    expect(tournamentRecord(h).cup).toBeNull();
    expect(tournamentRecord(h).cups).toBe(1);
    // The next cup draws new entrants.
    enterTournament(h, entryOf(h));
    expect(tournamentRecord(h).cup?.number).toBe(2);
  });
});

/**
 * A smart player can win a cup with real battles: 24 saves, each a full cup played to its end
 * (every save is played; nothing stops at the first title), in six slices of four so each case
 * stays inside the default test time, then one check over all of them. Deterministic: every
 * save, party, draw and battle is fixed by its seed.
 */
describe('the Crown Circuit is winnable (ENDGAME)', () => {
  const total = (f: { base: Record<string, number> }) => Object.values(f.base).reduce((a, b) => a + b, 0);
  /** Each save's finish (1 = the cup won), in save order. */
  const finishes: number[] = [];

  function playCup(seed: number): number {
    const g = fresh(seed);
    // A strong party: the highest base-total finals, one per family (as the facility sims).
    const finals = [...g.db.forms.values()]
      .filter((f) => f.final && !f.legendary && f.learnset.length > 0)
      .sort((a, b) => total(b) - total(a) || (a.id < b.id ? -1 : 1));
    const seen = new Set<string>();
    const picked = finals.filter((f) => !seen.has(f.familyId) && seen.add(f.familyId));
    g.setParty(
      g.party().map((k, i) => {
        const f = picked[i];
        return f
          ? createKindrel(
              { uid: k.uid, formId: f.id, level: k.level, capture: { ...k.capture, formId: f.id } },
              g.db,
            )
          : k;
      }),
    );
    enterTournament(g, entryOf(g));
    for (let round = 0; round < 6 && tournamentRecord(g).cup; round++) {
      const b = prepareTournamentBattle(g);
      const player = createAiAgent('player', { tier: 4, data: b.data, forms: g.db.forms });
      const res = simulateBattle(b.setup, [player, b.foe()], b.data, {
        createRng,
        features: b.features,
      }).result;
      reportTournamentBattle(g, b, res);
    }
    expect(tournamentRecord(g).cup).toBeNull();
    return tournamentRecord(g).bestFinish ?? -1;
  }

  for (const from of [11, 15, 19, 23, 27, 31])
    it(`plays saves ${from}–${from + 3} to the end of their cup`, () => {
      for (let seed = from; seed < from + 4; seed++) finishes.push(playCup(seed));
    });

  it('at least one of the 24 cups is won', () => {
    expect(finishes).toHaveLength(24);
    expect(finishes.filter((f) => f === 1).length, `finishes: ${finishes.join(',')}`).toBeGreaterThan(0);
  });
});
