/**
 * Trainer classes, rank and the player's Calls in the playable game (track CLASS; design
 * document §18 v0.36, v0.38, v0.51, v0.56; §19 v0.37; §22 v0.40). Headless: the real
 * `SliceGame`, real battles through the battle driver, real saves.
 */
import { describe, expect, test } from 'vitest';
import type { BattleFormat, BattleKind } from '../../../src/contracts/battle';
import type { CallId, FormId, HabitatId, ItemId, RegionId, TrainerId } from '../../../src/contracts/ids';
import { TALENT_ALLOWANCE } from '../../../src/contracts/talent';
import { presetIdFor } from '../../../src/engine/battle/features/presets';
import { isSellable } from '../../../src/engine/economy';
import { comboStepLock } from '../../../src/engine/progression/combos/workshop';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import { withTrainingBonus } from '../../../src/engine/progression/library';
import { createRng } from '../../../src/engine/rng';
import {
  ARTIFICER_CATALYST_DIG_MUL,
  ARTIFICER_ORB_DISCOUNT,
  BEASTMASTER_TRAINING_SHARE,
  CAPTURE_LEVELS_PER_RANK,
  CLASS_CAPTURE_BONUS,
  captureCapability,
  captureClassBonus,
  classDigTable,
  comboTierEarly,
  extraTier4Of,
  SECONDARY_CLASS_MIN_RANK,
  trainingBonusShare,
} from '../../../src/engine/trainers/classes';
import {
  masteryRulesOf,
  TRAINER_RANK_THRESHOLDS,
  TRAINER_RANK_WEIGHTS,
} from '../../../src/engine/trainers/ledger';
import { championshipFlag, trainerDefeatedFlag, tryCompleteRegion } from '../../../src/engine/world/travel';
import { BattleDriver } from '../../../src/game/battle/driver';
import { championshipOf, scoutLine, talkToRegistrar } from '../../../src/game/campaign/championshipRun';
import { applyDeskAction, deskOptions } from '../../../src/game/campaign/desk';
import { hallWonFlag } from '../../../src/game/campaign/halls';
import { regionPack } from '../../../src/game/campaign/regions';
import { runShop, shopLines } from '../../../src/game/campaign/shop';
import { regionForms } from '../../../src/game/campaign/testStart';
import { runTraining } from '../../../src/game/campaign/training';
import { habitatFoundFlag } from '../../../src/game/slice/accomplish';
import {
  CLASS_OFFER_LATER_FLAG,
  CLASS_PICK_TEXT,
  classChoiceLabel,
  classOfferPending,
  classRoster,
  runClassOffer,
} from '../../../src/game/slice/classOffer';
import {
  createSliceSaveSystem,
  PLAYER_CALLS,
  PLAYER_ID,
  SliceGame,
  STARTER_FORMS,
} from '../../../src/game/slice/game';
import { sliceShellModel } from '../../../src/game/slice/shellScreens';
import { battleFacts, PlayerClassError, switchMoment } from '../../../src/game/trainer/playerClass';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play, simulate, throwOrb, wild, wildRequest } from './helpers';

const system = createSliceSaveSystem(createMemoryStorage());

async function reload(g: SliceGame): Promise<SliceGame> {
  await g.saveTo();
  const back = await SliceGame.load(system);
  if (!back) throw new Error('the save did not load');
  return back;
}

function setFlag(g: SliceGame, flag: string, v: boolean): void {
  const f = g.flags.get() as Record<string, boolean | number>;
  f[flag] = v;
  g.flags.set(f as never);
}

/** A new game at Tidewater with the first partner. */
function tidewaterGame(seed = 31): SliceGame {
  const g = SliceGame.create(system, seed);
  const book = deskOptions(g.world.get()).find(
    (o) => o.action.kind === 'book' && o.action.region === 'tidewater',
  );
  g.world.set(applyDeskAction(g.world.get(), book?.action ?? { kind: 'leave' }).world);
  g.chooseStarter(STARTER_FORMS[0] as FormId);
  return g;
}

/** A full party of final forms caught in the region at the top of its band (wins reliably). */
function strengthen(g: SliceGame, region: RegionId): void {
  const band = g.world.get().regions[region]?.band;
  if (!band) throw new Error(`${region} not entered`);
  const forms = regionForms(region, (id) => g.db.forms.has(id)).filter((id) => g.db.forms.get(id)?.final);
  g.setParty(
    forms.slice(0, 6).map((formId, i) =>
      createKindrel(
        {
          uid: `strong-${region}-${i}` as never,
          formId,
          level: band.hi,
          capture: {
            method: 'beam',
            regionId: region,
            gameDay: 0,
            realTime: 0,
            level: band.hi,
            formId,
            originalTrainer: PLAYER_ID,
          },
        },
        g.db,
      ),
    ),
  );
}

function battle(g: SliceGame, id: string, kind: BattleKind, format: BattleFormat): 'won' | 'lost' {
  const prepared = g.prepare({
    kind,
    format,
    trainerIds: [id as TrainerId],
    rulesPreset: presetIdFor(kind),
    environment: { weather: 'clear' },
  });
  const after = g.afterBattle(prepared, simulate(prepared));
  if (after.end === 'won') setFlag(g, trainerDefeatedFlag(id), true);
  g.healAll();
  return after.end === 'won' ? 'won' : 'lost';
}

const kinds = (g: SliceGame) => g.ledger().entries.map((e) => e.kind);

describe('the player Calls (GDD §18)', () => {
  test('the player has every Call but Coordinate (a doubles Call, track COMBOS)', () => {
    for (const id of ['analyse', 'focus', 'rally', 'withdraw', 'brace', 'disrupt', 'recover'])
      expect(PLAYER_CALLS, id).toContain(id);
    const g = tidewaterGame();
    const p = g.prepare(wildRequest(wild('dripseed', 2)));
    expect(p.setup.sides[0].callIds).toEqual(expect.arrayContaining(['brace', 'disrupt', 'recover']));
  });

  test('Brace, Disrupt and Recover can be made in battle and cost CP', () => {
    const g = tidewaterGame();
    const p = g.prepare(wildRequest(wild('dripseed', 3)));
    const used: string[] = [];
    let turn = 0;
    const result = play(p, (view) => {
      turn++;
      // Turn 1: Brace (2 CP of the starting 2); turn 3 (CP regained at turn 2's end): Disrupt.
      const call = turn === 1 ? 'brace' : turn === 3 ? 'disrupt' : null;
      if (!call || view.own.cp < 2) return null;
      used.push(call);
      const target =
        call === 'brace' ? { side: 0 as const, slot: 0 as const } : { side: 1 as const, slot: 0 as const };
      const move = view.own.active[0]?.kindrel.moves[0]?.moveId;
      if (!move) return null;
      return {
        actions: [{ kind: 'move', slot: 0, moveId: move, target: { side: 1, slot: 0 } }],
        call: { callId: call as CallId, target },
      };
    });
    expect(used).toContain('brace');
    expect(result.perSide[0].callsUsed).toContain('brace');
    expect(result.perSide[0].cpSpent).toBeGreaterThanOrEqual(2);
  });
});

describe('choosing a class', () => {
  test('a new game has no class; the offer waits for a partner; the choice is saved', async () => {
    const g0 = SliceGame.create(system, 5);
    expect(g0.classes().primary).toBeNull();
    expect(classOfferPending(g0)).toBe(false);
    let g = tidewaterGame();
    expect(classOfferPending(g)).toBe(true);
    g.setPrimaryClass('warden');
    expect(classOfferPending(g)).toBe(false);
    g = await reload(g);
    expect(g.classes()).toEqual({ primary: 'warden', secondary: null, secondaryCall: null });
    expect(() => g.setPrimaryClass('no-such-class')).toThrow(PlayerClassError);
  });

  test('a test start defers the offer (the menu still chooses)', () => {
    const g = tidewaterGame();
    setFlag(g, CLASS_OFFER_LATER_FLAG, true);
    expect(classOfferPending(g)).toBe(false);
  });

  test('the offer: look at one, go back, register another', async () => {
    const g = tidewaterGame();
    const answers = [0, 1, 5, 0]; // Tactician → "See the others" → Warden → register.
    const said: string[] = [];
    const ui = {
      say: async (_s: string | undefined, lines: readonly string[]) => {
        said.push(...lines);
      },
      choose: async () => answers.shift() ?? 0,
      toast: () => {},
    };
    const roster = [...g.db.classes.keys()];
    expect(roster).toHaveLength(6);
    const chosen = await runClassOffer(g, ui);
    expect(chosen).toBe(roster[5]);
    expect(g.classes().primary).toBe(roster[5]);
    expect(said.join(' ')).toMatch(/registered as/);
    expect(await runClassOffer(g, ui)).toBeNull();
  });

  test('the class is locked inside an endurance stage, free between bracket rounds', () => {
    const base = { councilIndex: 0, finalIndex: 0 } as never;
    expect(switchMoment(true, undefined)).toEqual({ kind: 'battle' });
    expect(switchMoment(false, undefined)).toEqual({ kind: 'field' });
    const council = { ...(base as object), stage: 'council', councilIndex: 2, finalIndex: 0 } as never;
    expect(switchMoment(false, council)).toEqual({
      kind: 'championship',
      stage: 'council',
      battlesInStage: 2,
    });
    const g = tidewaterGame();
    expect(g.classLock()).toBeNull();
    expect(g.classLock(true)).toMatch(/battle/);
  });
});

describe('classes in battle (GDD §18 v0.38)', () => {
  test("the primary class becomes the side's battle class, with its enhanced Calls", () => {
    const g = tidewaterGame();
    g.setPrimaryClass('artificer');
    const p = g.prepare(wildRequest(wild('dripseed', 2)));
    const side = p.setup.sides[0];
    expect(side.classId).toBe('artificer');
    expect(side.trainerClass?.classId).toBe('artificer');
    expect(side.trainerClass?.enhancedCalls).toEqual(['recover', 'disrupt']);
    expect(side.trainerClass?.passive).toEqual([{ kind: 'itemUsesAdd', uses: 1 }]);
    // The Artificer's Disrupt costs 1 CP: the battle view says so.
    const driver = new BattleDriver(p.setup, p.data, {
      createRng,
      features: p.features,
      foe: p.foe,
      playerId: 'player',
    });
    const step = driver.start();
    if (step.prompt.kind !== 'turn') throw new Error('no turn');
    const costs = step.prompt.view.own.callCosts ?? [];
    expect(costs.find((c) => c.callId === 'disrupt')?.cp).toBe(1);
    expect(costs.find((c) => c.callId === 'brace')?.cp).toBe(2);
  });

  test('no class: no class effects', () => {
    const g = tidewaterGame();
    const p = g.prepare(wildRequest(wild('dripseed', 2)));
    expect(p.setup.sides[0].trainerClass).toBeUndefined();
  });

  test('the secondary class needs rank 3, then adds its half passive and one Call', () => {
    const g = tidewaterGame();
    g.setPrimaryClass('tactician');
    expect(() => g.setSecondaryClass('warden', 'brace')).toThrow(/rank 3/);
    // Two regions' worth of halls and titles (the rank thresholds' design point).
    for (let i = 0; i < 12; i++) g.recordAccomplishment('hallWin');
    g.recordAccomplishment('championshipTitle');
    g.recordAccomplishment('championshipTitle');
    expect(g.trainerRank()).toBeGreaterThanOrEqual(SECONDARY_CLASS_MIN_RANK);
    expect(() => g.setSecondaryClass('tactician', 'withdraw')).toThrow(/differ/);
    expect(() => g.setSecondaryClass('warden', 'focus')).toThrow(/enhanced/);
    g.setSecondaryClass('warden', 'brace');
    const side = g.prepare(wildRequest(wild('dripseed', 2))).setup.sides[0];
    expect(side.secondaryClass?.classId).toBe('warden');
    expect(side.secondaryClass?.enhancedCalls).toEqual(['brace']);
    // Half strength: −5 stamina becomes −3 (rounded away from zero).
    expect(side.secondaryClass?.passive).toEqual([
      { kind: 'staminaCostAdd', staminaTier: 'defensive', add: -3 },
    ]);
    // A new primary equal to the secondary drops the secondary.
    g.setPrimaryClass('warden');
    expect(g.classes()).toEqual({ primary: 'warden', secondary: null, secondaryCall: null });
  });
});

describe('capture odds use the trainer (GDD §22 v0.40)', () => {
  test('class bonus, capability and knowledge', () => {
    expect(captureClassBonus('naturalist' as never, null)).toBe(CLASS_CAPTURE_BONUS.naturalist);
    expect(captureClassBonus('tactician' as never, 'naturalist' as never)).toBeCloseTo(0.075);
    expect(captureClassBonus(null, null)).toBe(0);
    expect(captureCapability(40, 1)).toBe(40);
    expect(captureCapability(40, 3)).toBe(40 + 2 * CAPTURE_LEVELS_PER_RANK);

    const g = tidewaterGame();
    const band = g.band();
    if (!band) throw new Error('no band');
    let t = g.captureTrainer();
    expect(t.classBonus).toBe(0);
    expect(t.trainerCapability).toBe(band.hi);
    const starter = g.party()[0]?.formId as FormId;
    expect(t.knowledgeOf({ formId: starter })).toBe(2);
    expect(t.knowledgeOf({ formId: 'nutgrub' as FormId })).toBe(0);
    g.setPrimaryClass('naturalist');
    for (let i = 0; i < 9; i++) g.recordAccomplishment('hallWin'); // 27 points: rank 2.
    t = g.captureTrainer();
    expect(t.classBonus).toBe(0.15);
    expect(t.trainerCapability).toBe(band.hi + CAPTURE_LEVELS_PER_RANK);
    // The battle's capture resolver carries them.
    const p = g.prepare(wildRequest(wild('nutgrub', 2)));
    const f = p.features.capture?.({
      orbId: 'field-orb' as ItemId,
      target: p.setup.sides[1].roster[0] as never,
    } as never);
    expect(f?.classBonus).toBe(0.15);
    expect(f?.trainerCapability).toBe(band.hi + CAPTURE_LEVELS_PER_RANK);
    expect(f?.knowledge).toBe(0);
  });
});

describe('accomplishments and rank (GDD §19 v0.37)', () => {
  test('a capture, a hidden habitat, a route win, a hall win and an evolution are recorded', async () => {
    let g = tidewaterGame(77);
    g.setPrimaryClass('naturalist');
    expect(g.trainerRank()).toBe(1);

    // A capture in a hidden (underground) habitat: the habitat once, the capture each time.
    const hidden = regionPack('tidewater')?.habitats.find((h) => h.underground);
    if (!hidden) throw new Error('no underground habitat in Tidewater');
    g.setItems({ ...g.items(), ['field-orb' as ItemId]: 30 });
    let caught = false;
    for (let i = 0; i < 6 && !caught; i++) {
      g.healAll();
      const enc = { ...wild('nutgrub', 2), habitatId: hidden.id as HabitatId };
      const p = g.prepare(wildRequest(enc));
      caught = g.afterBattle(p, play(p, throwOrb)).end === 'caught';
    }
    expect(caught).toBe(true);
    expect(g.flags.get()[habitatFoundFlag(hidden.id) as never]).toBe(true);
    expect(kinds(g).filter((k) => k === 'habitatDiscovered')).toHaveLength(1);
    const capture = g.ledger().entries.find((e) => e.kind === 'capture');
    expect(capture?.stats).toMatchObject({ first: 1, hiddenHabitat: 1 });
    expect(capture?.classId).toBe('naturalist');

    // A route trainer and the first hall master, with a strong party.
    strengthen(g, 'tidewater' as RegionId);
    const pack = regionPack('tidewater');
    const route = (pack?.trainers ?? []).find((t) => t.role === 'route' && t.format === 'singles');
    if (!route) throw new Error('no route trainer');
    expect(battle(g, route.id, 'trainer', 'singles')).toBe('won');
    expect(kinds(g)).toContain('battleWin');
    // A beaten trainer adds nothing again.
    const n = g.ledger().entries.length;
    const again = g.prepare({
      kind: 'trainer',
      format: 'singles',
      trainerIds: [route.id],
      rulesPreset: presetIdFor('trainer'),
      environment: { weather: 'clear' },
    });
    g.afterBattle(again, simulate(again));
    expect(g.ledger().entries.length).toBe(n);

    const hallId = pack?.def.hallIds[0] as string;
    const hall = pack?.halls.find((h) => h.id === hallId);
    if (!hall) throw new Error('no hall');
    expect(battle(g, hall.hallMasterId, 'hall', hall.format)).toBe('won');
    const hallWin = g.ledger().entries.find((e) => e.kind === 'hallWin');
    expect(hallWin?.stats).toHaveProperty('withdraws');
    expect(hallWin?.stats).toHaveProperty('fainted');

    // An evolution (the evolution screen writes the evolved Kindrel back).
    const k = g.party()[0];
    if (!k) throw new Error('no party');
    g.replaceKindrels([
      {
        ...k,
        history: {
          ...k.history,
          evolutions: [
            ...k.history.evolutions,
            { from: k.formId, to: k.formId, level: k.level, regionId: 'tidewater' as RegionId, gameDay: 0 },
          ],
        },
      },
    ]);
    expect(kinds(g)).toContain('evolution');

    g = await reload(g);
    expect(g.ledger().entries.length).toBeGreaterThanOrEqual(5);
  });

  test('a championship title is recorded once, and rank grows with it', async () => {
    const g = tidewaterGame(91);
    const pack = regionPack('tidewater');
    for (const id of pack?.def.hallIds ?? []) {
      setFlag(g, hallWonFlag(id), true);
      g.recordAccomplishment('hallWin', { regionId: 'tidewater' as RegionId });
    }
    // Six halls: 18 points, still rank 1 (rank 2 needs 25).
    expect(TRAINER_RANK_THRESHOLDS[1]).toBe(25);
    expect(g.trainerRank()).toBe(1);
    let end = '';
    for (let talks = 0; talks < 4 && end !== 'complete'; talks++)
      end = await talkToRegistrar(
        {
          game: g,
          say: async () => {},
          choose: async () => 0,
          battle: async (id) => {
            setFlag(g, trainerDefeatedFlag(id), true);
            return 'won';
          },
          save: () => {},
          complete: (r) => {
            setFlag(g, championshipFlag(r), true);
            g.world.set(tryCompleteRegion(g.world.get(), r, g.flags.get(), []));
          },
        },
        'tidewater' as RegionId,
      );
    expect(end).toBe('complete');
    expect(championshipOf(g, 'tidewater')?.stage).toBe('complete');
    expect(kinds(g).filter((k) => k === 'championshipTitle')).toHaveLength(1);
    // Six halls and a title: 30 points, rank 2 (rank 3 needs a second region).
    expect(TRAINER_RANK_WEIGHTS.championshipTitle).toBe(12);
    expect(g.trainerRank()).toBe(2);
  });
});

describe('battle facts', () => {
  test('Calls, combos and faints of one side', () => {
    const facts = battleFacts({
      perSide: [
        { callsUsed: ['withdraw', 'withdraw', 'brace'] as CallId[], cpSpent: 0, switches: 0 },
        { callsUsed: [], cpSpent: 0, switches: 0 },
      ],
      perKindrel: [
        { side: 0, comboUses: [{ comboId: 'x', count: 2 }], fainted: true },
        { side: 1, comboUses: [{ comboId: 'y', count: 5 }], fainted: true },
      ],
    } as never);
    expect(facts).toMatchObject({ withdraws: 2, braces: 1, rallies: 0, combos: 2, fainted: 1 });
  });
});

describe('the mending house coach and classes (track CLASS, with GAP-ECON)', () => {
  const coachUi = (answers: number[]) => ({
    say: async () => {},
    choose: async () => answers.shift() ?? 99,
    toast: () => {},
  });

  test('the drill bonus: a share of the way to the next rank, never reaching it', () => {
    expect(trainingBonusShare('beastmaster' as never, null)).toBe(BEASTMASTER_TRAINING_SHARE);
    expect(trainingBonusShare('warden' as never, 'beastmaster' as never)).toBe(
      BEASTMASTER_TRAINING_SHARE / 2,
    );
    expect(trainingBonusShare('warden' as never, null)).toBe(0);
    const g = tidewaterGame();
    const k = g.party()[0];
    const move = k?.library[0]?.moveId;
    if (!k || !move) throw new Error('no move');
    const at = (pts: number) => ({
      ...k,
      library: k.library.map((e, i) => (i === 0 ? { ...e, masteryPts: pts } : e)),
    });
    // Rank 1 (8 points) to rank 2 (20): a quarter is 3 points.
    expect(withTrainingBonus(at(8), move, 0.25).library[0]?.masteryPts).toBe(11);
    // Never reaches the next rank: 19 stays below 20.
    expect(withTrainingBonus(at(19), move, 0.25).library[0]?.masteryPts).toBe(19);
    expect(withTrainingBonus(at(8), move, 0)).toEqual(at(8));
  });

  test('a Beastmaster drills further, and a coach visit writes one trainingSession', async () => {
    for (const cls of ['beastmaster', 'warden'] as const) {
      const g = tidewaterGame();
      g.setPrimaryClass(cls);
      g.wallet.set({ ...g.wallet.get(), marks: 5_000 });
      const move = g.party()[0]?.library[0]?.moveId;
      // Kindrel 0 → move 0 (rank 0 → 1), Kindrel 0 → move 0 (rank 1 → 2), Done.
      await runTraining(g, coachUi([0, 0, 0, 0, 1]));
      const pts = g.party()[0]?.library.find((e) => e.moveId === move)?.masteryPts ?? 0;
      // Rank 2 is 20 points; the Beastmaster adds a quarter of the way to rank 3 (36): 4.
      expect(pts, cls).toBe(cls === 'beastmaster' ? 24 : 20);
      const sessions = g.ledger().entries.filter((e) => e.kind === 'trainingSession');
      expect(sessions, cls).toHaveLength(1);
      expect(sessions[0]?.stats).toEqual({ drills: 2 });
      expect(sessions[0]?.classId).toBe(cls);
    }
  });

  test('a visit with no drill writes nothing', async () => {
    const g = tidewaterGame();
    await runTraining(g, coachUi([1]));
    expect(kinds(g)).not.toContain('trainingSession');
  });
});

describe('class perks and records, v2 (track CLASS)', () => {
  test('a created combo is recorded (the workshop writes the Kindrel back)', () => {
    const g = tidewaterGame();
    g.setPrimaryClass('combat-specialist');
    const k = g.party()[0];
    const comboId = [...g.db.combos.keys()][0];
    if (!k || !comboId) throw new Error('no combo');
    g.replaceKindrels([
      {
        ...k,
        history: { ...k.history, combosCreated: [...k.history.combosCreated, { comboId, gameDay: 0 }] },
      },
    ]);
    const e = g.ledger().entries.find((x) => x.kind === 'comboCreated');
    expect(e?.classId).toBe('combat-specialist');
  });

  test("the Combat Specialist's workshop opens conditional and reactive combos without the talent", () => {
    const g = tidewaterGame();
    strengthen(g, 'tidewater' as RegionId);
    const k0 = g.party()[0];
    if (!k0) throw new Error('no party');
    const k = { ...k0, library: k0.library.map((e) => ({ ...e, masteryPts: 80 })) };
    const ctx = { inBattle: false, stageLocked: false, atFacility: true, talents: [] };
    expect(comboStepLock(k, 'reactive', ctx, g.db)?.text).toMatch(/talent/);
    expect(comboStepLock(k, 'reactive', { ...ctx, earlyTier: true }, g.db)?.text ?? '').not.toMatch(/talent/);
    expect(comboTierEarly('combat-specialist' as never)).toBe(true);
    expect(comboTierEarly('warden' as never)).toBe(false);
    // The shell model the menu opens reads the class.
    g.setPrimaryClass('combat-specialist');
    expect(sliceShellModel(g).comboCtx(k, true).earlyTier).toBe(true);
    g.setPrimaryClass('warden');
    expect(sliceShellModel(g).comboCtx(k, true).earlyTier).toBeUndefined();
  });

  test("the Beastmaster's designated Kindrel has one more tier-4 talent", () => {
    const g = tidewaterGame();
    const [a] = g.party();
    if (!a) throw new Error('no party');
    expect(() => g.setDesignated(a.uid)).toThrow(/Beastmaster/);
    g.setPrimaryClass('beastmaster');
    g.setDesignated(a.uid);
    expect(g.designatedKindrel()).toBe(a.uid);
    const model = sliceShellModel(g);
    expect(model.talentAllowance(a).tier4).toBe(TALENT_ALLOWANCE.tier4 + 1);
    expect(model.talentAllowance({ uid: 'other' as never }).tier4).toBe(TALENT_ALLOWANCE.tier4);
    expect(extraTier4Of(g.db.classes, 'warden' as never, 'beastmaster' as never)).toBe(1);
    expect(extraTier4Of(g.db.classes, 'warden' as never, null)).toBe(0);
    expect(() => g.setDesignated('nobody')).toThrow(/not yours/);
  });

  test("the Tactician scouts a bracket opponent's lead", () => {
    const g = tidewaterGame();
    const pack = regionPack('tidewater');
    const route = (pack?.trainers ?? []).find((t) => t.role === 'route');
    if (!route) throw new Error('no trainer');
    expect(scoutLine(g, route.id, 'bracket')).toEqual([]);
    g.setPrimaryClass('tactician');
    const lead = g.npcLead(route.id);
    expect(lead).not.toBeNull();
    expect(scoutLine(g, route.id, 'bracket')[0]).toMatch(/^Scouting: they lead with /);
    expect(scoutLine(g, route.id, 'council')).toEqual([]);
  });

  test('knowledge 1 once an owned Kindrel has met the form in battle', () => {
    const g = tidewaterGame();
    expect(g.captureTrainer().knowledgeOf({ formId: 'nutgrub' as FormId })).toBe(0);
    const p = g.prepare(wildRequest(wild('nutgrub', 2)));
    g.afterBattle(p, play(p));
    expect(g.captureTrainer().knowledgeOf({ formId: 'nutgrub' as FormId })).toBe(1);
  });
});

describe('the Artificer and Warden field perks (owner decision v0.68)', () => {
  test('an Artificer pays 15% less for orbs, and only orbs', async () => {
    const g = tidewaterGame();
    const base = new Map(shopLines(g).map((l) => [l.id, l.price]));
    g.setPrimaryClass('artificer');
    const lines = shopLines(g);
    for (const l of lines) {
      const was = base.get(l.id) ?? 0;
      const orb = g.db.items.get(l.id)?.kind === 'orb';
      expect(l.price, l.id).toBe(orb ? Math.round(was * (1 - ARTIFICER_ORB_DISCOUNT)) : was);
    }
    expect(lines.find((l) => l.id === 'field-orb')?.price).toBe(85);
    // Buying charges the discounted price; orbs are not finds, so the no-farming sale cap and
    // selling are untouched.
    g.wallet.set({ ...g.wallet.get(), marks: 1000 });
    const orbs = g.items()['field-orb' as ItemId] ?? 0;
    await runShop(g, {
      say: async () => {},
      toast: () => {},
      choose: (() => {
        const a = [lines.findIndex((l) => l.id === 'field-orb'), 0, 99];
        return async () => a.shift() ?? 99;
      })(),
    });
    expect(g.marks()).toBe(1000 - 85);
    expect(g.items()['field-orb' as ItemId]).toBe(orbs + 1);
    const orb = g.db.items.get('field-orb' as ItemId);
    if (!orb) throw new Error('no orb');
    expect(isSellable(orb)).toBe(false);
    g.setPrimaryClass('warden');
    expect(shopLines(g).find((l) => l.id === 'field-orb')?.price).toBe(100);
  });

  test("an Artificer's dig spots weigh catalysts 1.5 times", () => {
    const table = [
      { kind: 'mineral' as const, weight: 50, itemIds: [] },
      { kind: 'catalyst' as const, weight: 10, itemIds: [] },
    ];
    expect(classDigTable('artificer' as never, table)[1]?.weight).toBe(15);
    expect(classDigTable('artificer' as never, table)[0]?.weight).toBe(50);
    expect(classDigTable('warden' as never, table)).toBe(table);
    expect(ARTIFICER_CATALYST_DIG_MUL).toBe(1.5);
  });

  test('the class text says what the perks do; nothing names crafting', () => {
    for (const c of tidewaterGame().db.classes.values())
      expect(c.fieldPerk).not.toMatch(/craft|field-hazard/i);
    expect(masteryRulesOf({ id: 'artificer' as never }).map((r) => r.kind)).not.toContain('itemCrafted');
  });
});

// Track FIX-GUIDANCE, item 5: each class says what it is good at on the choice itself, in plain
// words, before the pick; the confirm page's description uses no unexplained term.
describe('the class choice shows each description before the pick', () => {
  test('labels every class with its plain summary, and the confirm page with a plain description', async () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 3);
    g.chooseStarter(STARTER_FORMS[0] as FormId, 'tidewater' as RegionId);
    const asked: { lines: string[]; options: string[] }[] = [];
    const answers = [0, 0];
    const ui = {
      say: async () => {},
      choose: async (_s: string | undefined, lines: readonly string[], options: readonly string[]) => {
        asked.push({ lines: [...lines], options: [...options] });
        return answers.shift() ?? 0;
      },
      toast: () => {},
    };
    await runClassOffer(g, ui);
    const first = asked[0];
    const roster = classRoster(g);
    expect(first?.options).toEqual(roster.map(classChoiceLabel));
    for (const c of roster) {
      expect(CLASS_PICK_TEXT[c.id], c.id).toBeDefined();
      expect(classChoiceLabel(c)).toBe(`${c.name}: ${CLASS_PICK_TEXT[c.id]?.short}`);
      // No unexplained battle jargon in the plain text.
      expect(CLASS_PICK_TEXT[c.id]?.plain, c.id).not.toMatch(
        /\b(Rally|Recover|Brace|Focus|Disrupt|Withdraw\w*|actives|CP)\b/,
      );
    }
    expect(asked[1]?.lines[0]).toBe(CLASS_PICK_TEXT[roster[0]?.id as string]?.plain);
  });
});
