/**
 * Set style in the facilities (owner decision 2026-12-09, GDD v0.70; track FRONTIER): every
 * post-game facility battle plays without the v0.64 switch offer; the trials and the Crown
 * Circuit keep it, and the battle-kind presets are unchanged (the campaign keeps it).
 */
import { describe, expect, it } from 'vitest';
import { FACILITIES, HORIZON_SPIRE } from '../../../content/endgame/facilities';
import { LOAN_LADDER } from '../../../content/endgame/rentals';
import type { BattleSetup } from '../../../src/contracts/battle';
import { trainerId } from '../../../src/contracts/ids';
import { KIND_RULES } from '../../../src/engine/battle/features/presets';
import { greedyAgent } from '../../../src/engine/battle/view';
import type { FacilityOpponent } from '../../../src/engine/endgame';
import { createRng } from '../../../src/engine/rng';
import { BattleDriver } from '../../../src/game/battle/driver';
import {
  createLateSave,
  enterLoan,
  enterSpire,
  FACILITY_SET_STYLE,
  facilityRules,
  prepareLoanBattle,
  prepareSpireBattle,
  prepareTrialBattle,
} from '../../../src/game/endgame';
import type { PreparedBattle } from '../../../src/game/slice/game';
import { createSliceSaveSystem } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

const late = (seed = 99) => createLateSave(createSliceSaveSystem(createMemoryStorage()), seed);

const opponent = (battle: number): FacilityOpponent => ({
  battle,
  setIndex: 0,
  setEnd: false,
  trainer: {
    id: trainerId('t'),
    name: 'T',
    title: 'T',
    role: 'entrantC',
    regionId: 'global',
    relLevel: [1000, 1000],
    storyPos: 1000,
    aiProfile: 'adaptive',
    team: { members: [] },
    format: 'singles',
    intro: [],
    defeat: [],
  },
  aiTier: 2,
  level: 420,
  seed: 1,
  kind: 'facility',
});

/** Plays a prepared battle through the driver (as the view does) and counts switch offers. */
function offersIn(p: PreparedBattle, setup: BattleSetup = p.setup): { offers: number; turns: number } {
  const driver = new BattleDriver(setup, p.data, {
    createRng,
    features: p.features,
    foe: p.foe,
    playerId: 'player',
  });
  const greedy = greedyAgent('player', p.data);
  const rng = createRng(1);
  let offers = 0;
  let step = driver.start();
  for (let i = 0; i < 400; i++) {
    const pr = step.prompt;
    if (pr.kind === 'end') return { offers, turns: pr.result.turns };
    if (pr.kind === 'replace') step = driver.answerReplace(greedy.chooseReplacements(pr.view, pr.req, rng));
    else if (pr.kind === 'offer') {
      offers++;
      step = driver.answerOffer(null);
    } else step = driver.answerTurn(greedy.chooseTurn(pr.view, pr.req, rng));
  }
  throw new Error('battle did not end');
}

describe('set style in the facilities', () => {
  it('every facility, and the Loan Ladder, turns the switch offer off', () => {
    expect(FACILITY_SET_STYLE.switchOffer).toBe(false);
    for (const def of [...FACILITIES, LOAN_LADDER])
      for (const battle of [0, 6, 13])
        expect(facilityRules(def, opponent(battle)).switchOffer, def.id).toBe(false);
  });

  it('the campaign presets keep the offer (only facility battles override it)', () => {
    for (const kind of ['trainer', 'hall', 'championship', 'rival', 'story', 'boss', 'facility'] as const)
      expect(KIND_RULES[kind].switchOffer, kind).toBe(true);
  });

  it('a prepared Horizon Spire battle and a Loan Ladder battle play set style', () => {
    const g = late();
    enterSpire(
      g,
      g
        .party()
        .slice(0, 3)
        .map((k) => k.uid as string),
    );
    expect(prepareSpireBattle(g).setup.rules.switchOffer).toBe(false);
    enterLoan(g);
    expect(prepareLoanBattle(g).setup.rules.switchOffer).toBe(false);
  });

  it('the trials keep the offer', () => {
    expect(prepareTrialBattle(late(), 'trial-even-ground').setup.rules.switchOffer).toBe(true);
  });

  it('the engine never offers a switch in a facility battle; the same battle with the offer does', () => {
    const g = late();
    enterSpire(
      g,
      g
        .party()
        .slice(0, 3)
        .map((k) => k.uid as string),
      HORIZON_SPIRE,
    );
    const p = prepareSpireBattle(g);
    // v0.83 changed both teams. Start at a knockout opportunity so both runs exercise the switch rule.
    const lead = p.setup.sides[1].roster[0];
    if (!lead) throw new Error('Missing opposing lead');
    lead.hp = 1;
    const set = offersIn(p);
    expect(set.turns).toBeGreaterThan(0);
    expect(set.offers).toBe(0);
    const offered = offersIn(p, { ...p.setup, rules: { ...p.setup.rules, switchOffer: true } });
    expect(offered.offers).toBeGreaterThan(0);
  });
});
