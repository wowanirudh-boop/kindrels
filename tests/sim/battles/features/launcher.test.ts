/** The battle launcher (REVIEW C9, C10; track T13): request → setup for every battle kind. */

import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  BATTLE_KINDS,
  type BattleKind,
  type BattleRequest,
  type SideSetup,
} from '../../../../src/contracts/battle';
import { classId, formId, type TrainerId } from '../../../../src/contracts/ids';
import type { TrainerClassDef } from '../../../../src/contracts/trainer';
import type { WildEncounter } from '../../../../src/contracts/world';
import { simulateBattle } from '../../../../src/engine/battle/core';
import { cooperativeAgent } from '../../../../src/engine/battle/doubles';
import { DEFAULT_EFFECTS, validateSetupEffects } from '../../../../src/engine/battle/effects';
import { KIND_RULES, presetIdFor } from '../../../../src/engine/battle/features';
import { randomAgent } from '../../../../src/engine/battle/view';
import { secondaryGrant } from '../../../../src/engine/trainers/classes';
import {
  battleClassOf,
  battleDataFrom,
  buildBattleSetup,
  type LaunchDeps,
  LaunchError,
  PLAYER_CONTROLLER,
} from '../../../../src/game/battle/launcher';
import { createTestRng } from '../helpers/testRng';
import { cid, F_DATA, FEATURES, ITEMS, k } from './helpers';

const encounter: WildEncounter = {
  formId: formId('form-wildling'),
  level: 12,
  regionId: 'r' as never,
  areaId: 'a' as never,
  habitatId: 'h' as never,
  climate: 'temperate' as never,
  weather: 'clear',
  period: 'day' as never,
};

const deps = (more: Partial<LaunchDeps> = {}): LaunchDeps => ({
  seed: 77,
  player: {
    trainerId: 'hero' as TrainerId,
    roster: [k('p1'), k('p2'), k('p3')],
    callIds: [cid('rally')],
    items: { [ITEMS.tonic.id]: 3 },
  },
  trainerSide: (id): SideSetup => ({
    trainerId: id,
    roster: [k(`${id}-1`), k(`${id}-2`)],
    controllers: [`npc:${id}`],
    callIds: [cid('focus')],
  }),
  wildSide: (enc): SideSetup => ({
    roster: [{ ...k('wildling', { level: enc.level }), formId: enc.formId }],
    controllers: ['wild'],
    callIds: [],
  }),
  ...more,
});

const request = (kind: BattleKind, more: Partial<BattleRequest> = {}): BattleRequest => ({
  kind,
  format: 'singles',
  rulesPreset: presetIdFor(kind),
  environment: { weather: 'clear' },
  ...(kind === 'wild' ? { wild: encounter } : { trainerIds: ['rival-one' as TrainerId] }),
  ...more,
});

describe('buildBattleSetup', () => {
  it.each(BATTLE_KINDS)('%s: builds a setup the engine accepts and plays', (kind) => {
    const s = buildBattleSetup(request(kind), deps());
    expect(s.kind).toBe(kind);
    expect(s.seed).toBe(77);
    expect(s.sides[0].controllers).toEqual([PLAYER_CONTROLLER]);
    expect(s.sides[0].roster.map((x) => x.uid)).toEqual(['p1', 'p2', 'p3']);
    expect(s.rules).toEqual(KIND_RULES[kind]);
    expect(s.rules).not.toBe(KIND_RULES[kind]);
    if (kind === 'wild') {
      expect(s.sides[1].trainerId).toBeUndefined();
      expect(s.sides[1].roster[0]?.formId).toBe(encounter.formId);
    } else {
      expect(s.sides[1].trainerId).toBe('rival-one');
      expect(s.rules.canRun || s.rules.canCapture).toBe(false);
    }
    const { result } = simulateBattle(s, [randomAgent('a', F_DATA), randomAgent('b', F_DATA)], F_DATA, {
      createRng: createTestRng,
      features: FEATURES,
    });
    expect(result.turns).toBeGreaterThan(0);
  });

  it('a variant preset and rule overrides apply', () => {
    const s = buildBattleSetup(
      request('championship', { rulesPreset: 'championship-endurance' as never }),
      deps({ rules: { turnLimit: 40 } }),
    );
    expect(s.rules.carryStamina).toBe(true);
    expect(s.rules.turnLimit).toBe(40);
  });

  it('cooperative doubles: the partner joins side 0 with its own controller', () => {
    const s = buildBattleSetup(
      request('story', {
        format: 'doubles',
        allyTrainerId: 'pal' as TrainerId,
        trainerIds: ['a' as TrainerId, 'b' as TrainerId],
      }),
      deps(),
    );
    expect(s.sides[0].controllers).toEqual([PLAYER_CONTROLLER, 'npc:pal']);
    expect(s.sides[0].roster.map((x) => x.uid)).toEqual(['p1', 'pal-1', 'p2', 'p3', 'pal-2']);
    expect(s.sides[0].callIds).toEqual([cid('rally')]);
    expect(s.sides[1].controllers).toEqual(['npc:a', 'npc:b']);
    expect(s.sides[1].roster.map((x) => x.uid)).toEqual(['a-1', 'b-1', 'a-2', 'b-2']);
    // Each trainer of the player's side owns its own Kindrels (track ENDGAME); the foe pair
    // shares one AI agent, so its side has no owners.
    expect(s.sides[0].owners).toEqual([0, 1, 0, 0, 1]);
    expect(s.sides[1].owners).toBeUndefined();
    const side0 = cooperativeAgent('x', s.sides[0].controllers, [
      randomAgent(PLAYER_CONTROLLER, F_DATA),
      randomAgent('npc:pal', F_DATA),
    ]);
    simulateBattle(s, [side0, randomAgent('y', F_DATA)], F_DATA, {
      createRng: createTestRng,
      features: FEATURES,
    });
  });

  it('refuses requests it cannot meet', () => {
    const bad: [string, BattleRequest, LaunchDeps?][] = [
      ['no encounter', { ...request('wild'), wild: undefined }],
      ['trainers in a wild battle', request('wild', { trainerIds: ['x' as TrainerId] })],
      ['no trainer', request('trainer', { trainerIds: [] })],
      ['two trainers in singles', request('trainer', { trainerIds: ['x' as TrainerId, 'y' as TrainerId] })],
      ['an ally in singles', request('story', { allyTrainerId: 'pal' as TrainerId })],
      ['an empty party', request('trainer'), deps({ player: { roster: [], callIds: [] } })],
    ];
    for (const [why, r, d] of bad) expect(() => buildBattleSetup(r, d ?? deps()), why).toThrow(LaunchError);
  });

  it('does not share objects with its inputs', () => {
    const d = deps();
    const s = buildBattleSetup(request('trainer'), d);
    (s.sides[0].roster[0] as { hp: number }).hp = 1;
    expect(d.player.roster[0]?.hp).not.toBe(1);
  });
});

describe('classes and items (track T13b)', () => {
  const classes = CONTENT.classes;

  it('fills each side’s battle class from the class catalog, and the player’s secondary class', () => {
    const grant = secondaryGrant(
      classId('naturalist'),
      classes.get(classId('warden')) as TrainerClassDef,
      cid('brace'),
      3,
    );
    const d = deps({
      classes,
      player: { ...deps().player, classId: classId('combat-specialist'), secondary: grant },
      trainerSide: (id): SideSetup => ({
        ...deps().trainerSide(id, request('trainer')),
        classId: classId('beastmaster'),
      }),
    });
    const s = buildBattleSetup(request('trainer'), d);
    expect(s.sides[0].trainerClass).toEqual({
      classId: 'combat-specialist',
      passive: [{ kind: 'comboStaminaMul', mul: 0.8 }],
      callMods: { focus: [{ kind: 'powerMul', mul: 1.1 }] },
      enhancedCalls: ['focus', 'coordinate'],
    });
    expect(s.sides[0].secondaryClass).toEqual({
      classId: 'warden',
      passive: [{ kind: 'staminaCostAdd', staminaTier: 'defensive', add: -3 }],
      callMods: { brace: [{ kind: 'damageTakenMul', mul: 0.6, bothActives: true }] },
      enhancedCalls: ['brace'],
    });
    // The Beastmaster's passive acts outside battle.
    expect(s.sides[1].trainerClass).toEqual({
      classId: 'beastmaster',
      passive: [],
      callMods: { rally: [{ kind: 'restoreStamina', amount: 15 }] },
      enhancedCalls: ['rally', 'recover'],
    });
    expect(validateSetupEffects(s, DEFAULT_EFFECTS)).toEqual([]);
    // Without the catalog no class acts; an unknown class is refused.
    expect(
      buildBattleSetup(request('trainer'), { ...d, classes: undefined }).sides[0].trainerClass,
    ).toBeUndefined();
    expect(() =>
      buildBattleSetup(request('trainer'), { ...d, player: { ...d.player, classId: classId('nobody') } }),
    ).toThrow(LaunchError);
  });

  it('every class in the catalog becomes a battle class that validates', () => {
    for (const def of classes.values()) {
      const c = battleClassOf(def);
      expect(DEFAULT_EFFECTS.validateAll(c.passive, 'class', def.id), def.id).toEqual([]);
      for (const mods of Object.values(c.callMods))
        expect(DEFAULT_EFFECTS.validateAll(mods, 'call', def.id), def.id).toEqual([]);
    }
  });

  it('battleDataFrom carries the item catalog', () => {
    const data = battleDataFrom(CONTENT);
    expect(data.items).toBe(CONTENT.items);
    expect(data.moves).toBe(CONTENT.moves);
  });
});
