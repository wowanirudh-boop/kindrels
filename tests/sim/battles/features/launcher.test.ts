/** The battle launcher (REVIEW C9, C10; track T13): request → setup for every battle kind. */
import { describe, expect, it } from 'vitest';
import {
  BATTLE_KINDS,
  type BattleKind,
  type BattleRequest,
  type SideSetup,
} from '../../../../src/contracts/battle';
import { formId, type TrainerId } from '../../../../src/contracts/ids';
import type { WildEncounter } from '../../../../src/contracts/world';
import { simulateBattle } from '../../../../src/engine/battle/core';
import { KIND_RULES, presetIdFor } from '../../../../src/engine/battle/features';
import { randomAgent } from '../../../../src/engine/battle/view';
import {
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
    simulateBattle(s, [randomAgent('x', F_DATA), randomAgent('y', F_DATA)], F_DATA, {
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
