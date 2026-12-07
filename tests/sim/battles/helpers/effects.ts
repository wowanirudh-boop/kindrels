/** Fixtures for effects, the field and doubles: moves with effects, doubles setups, agents. */
import type {
  ActiveTalent,
  BattleAction,
  BattleAgent,
  BattleData,
  BattleEnvironment,
  BattleKindrel,
  BattleRules,
  BattleSetup,
  SideView,
  SlotRef,
  TurnRequest,
} from '../../../../src/contracts/battle';
import { type MoveId, moveId, type TalentId, type TypeId } from '../../../../src/contracts/ids';
import type { EffectSpec, MoveCategory, MoveDef, Target } from '../../../../src/contracts/move';
import type { MajorStatusId } from '../../../../src/contracts/statuses';
import {
  legalActionsFromView,
  replacementOptions,
  type Simulation,
  simulateBattle,
} from '../../../../src/engine/battle/core';
import type { EffectRegistry } from '../../../../src/engine/battle/effects';
import { kindrel as baseKindrel, CHART, type KindrelOptions, MOVES, RULES } from './fixtures';
import { createTestRng } from './testRng';

interface MoveSpec {
  type?: TypeId;
  power?: number;
  category?: MoveCategory;
  accuracy?: number | null;
  priority?: number;
  target?: Target;
  effects?: EffectSpec[];
  tier?: MoveDef['staminaTier'];
}

function fx(id: string, o: MoveSpec): MoveDef {
  const power = o.power ?? 0;
  return {
    id: moveId(id),
    name: id,
    type: o.type ?? 'normal',
    category: o.category ?? (power > 0 ? 'physical' : 'status'),
    power,
    accuracy: o.accuracy === undefined ? null : o.accuracy,
    priority: o.priority ?? 0,
    target: o.target ?? (power > 0 ? 'foe' : 'self'),
    staminaTier: o.tier ?? 'basic',
    tags: [],
    effects: o.effects ?? [],
    learnTier: 1,
    requires: [],
    comboRole: 'attack',
    masteryTrack: 'power',
    variants: [],
  };
}

const inflict = (status: MajorStatusId, more: Partial<MoveSpec> = {}) =>
  fx(`inflict-${status}`, { target: 'foe', effects: [{ kind: 'inflict', status }], ...more });

export const FX = {
  ...MOVES,
  burnIt: inflict('burn'),
  frostIt: inflict('frostbite'),
  poisonIt: inflict('poison'),
  venomIt: inflict('venom'),
  paralyseIt: inflict('paralysis'),
  sleepIt: inflict('sleep'),
  daze: fx('daze', { target: 'foe', effects: [{ kind: 'volatile', status: 'confused' }] }),
  jab: fx('jab', { power: 20, effects: [{ kind: 'volatile', status: 'flinch' }] }),
  cinch: fx('cinch', { power: 20, effects: [{ kind: 'volatile', status: 'bound' }] }),
  goad: fx('goad', { target: 'foe', effects: [{ kind: 'volatile', status: 'provoked' }] }),
  lure: fx('lure', { priority: 2, effects: [{ kind: 'volatile', status: 'drawFire' }] }),
  bulwark: fx('bulwark', {
    priority: 3,
    tier: 'defensive',
    effects: [{ kind: 'volatile', status: 'guarding' }],
  }),
  cover: fx('cover', { priority: 3, tier: 'defensive', effects: [{ kind: 'guardAlly' }] }),
  limber: fx('limber', { effects: [{ kind: 'stages', stat: 'atk', by: 2, self: true }] }),
  restore: fx('restore', { effects: [{ kind: 'heal', num: 1, den: 2 }] }),
  sap: fx('sap', { power: 60, effects: [{ kind: 'drain', num: 1, den: 2 }] }),
  ram: fx('ram', { power: 60, effects: [{ kind: 'recoil', num: 1, den: 3 }] }),
  rainCall: fx('rain-call', { target: 'field', effects: [{ kind: 'weather', weather: 'rain' }] }),
  sunCall: fx('sun-call', { target: 'field', effects: [{ kind: 'weather', weather: 'sun' }] }),
  grove: fx('grove', { target: 'field', effects: [{ kind: 'terrain', terrain: 'overgrowth' }] }),
  barrier: fx('barrier', {
    target: 'ownSide',
    effects: [{ kind: 'sideCondition', condition: 'barrier', side: 'own' }],
  }),
  breeze: fx('breeze', {
    target: 'ownSide',
    effects: [{ kind: 'sideCondition', condition: 'followingWind', side: 'own' }],
  }),
  scatter: fx('scatter', {
    target: 'foeSide',
    effects: [{ kind: 'sideCondition', condition: 'shards', side: 'foe' }],
  }),
  tacks: fx('tacks', {
    target: 'foeSide',
    effects: [{ kind: 'sideCondition', condition: 'caltrops', side: 'foe' }],
  }),
  douse: fx('douse', { type: 'water', power: 80, category: 'special' }),
  sear: fx('sear', { type: 'fire', power: 80, category: 'special' }),
  vine: fx('vine', { type: 'grass', power: 80 }),
  bolt: fx('bolt', { type: 'electric', power: 80, category: 'special', accuracy: 0 }),
  dash: fx('dash', { power: 40, priority: 1 }),
  wave: fx('wave', { type: 'water', power: 80, category: 'special', target: 'allFoes' }),
  quake: fx('quake', { type: 'terra', power: 80, target: 'allOthers' }),
  pick: fx('pick', { power: 40, target: 'randomFoe' }),
  hit: fx('hit', { power: 80, target: 'anyOther' }),
  cheer: fx('cheer', { target: 'ally', effects: [{ kind: 'stages', stat: 'atk', by: 1 }] }),
} as const;
export type FxMove = keyof typeof FX;

export const FX_DATA: BattleData = {
  moves: new Map(Object.values(FX).map((m) => [m.id, m])),
  combos: new Map(),
  calls: new Map(),
  typeChart: CHART,
};

export const fxId = (m: FxMove): MoveId => FX[m].id;

export interface FxKindrelOptions extends Omit<KindrelOptions, 'moves'> {
  moves?: FxMove[];
  status?: MajorStatusId | null;
  talents?: EffectSpec[][];
}

/** A fixture Kindrel with effect moves, an optional status and talents. */
export function fk(uid: string, o: FxKindrelOptions = {}): BattleKindrel {
  const { moves, status, talents, ...rest } = o;
  const k = baseKindrel(uid, rest);
  return {
    ...k,
    moves: (moves ?? ['tap']).map((m) => ({ moveId: fxId(m) })),
    status: status ?? null,
    talents: (talents ?? []).map(
      (effects, i): ActiveTalent => ({ id: `talent-${uid}-${i}` as TalentId, effects }),
    ),
  };
}

export function fxSetup(
  a: BattleKindrel[],
  b: BattleKindrel[],
  o: {
    seed?: number;
    format?: 'singles' | 'doubles';
    environment?: Partial<BattleEnvironment>;
    rules?: Partial<BattleRules>;
    controllers?: [string[], string[]];
  } = {},
): BattleSetup {
  const format = o.format ?? 'singles';
  const [ca, cb] = o.controllers ?? [['a'], ['b']];
  return {
    kind: 'trainer',
    format,
    seed: o.seed ?? 1,
    sides: [
      { roster: a, controllers: ca, callIds: [] },
      { roster: b, controllers: cb, callIds: [] },
    ],
    environment: { weather: 'clear', ...o.environment },
    rules: { ...RULES, ...o.rules },
  };
}

export function fxRun(
  s: BattleSetup,
  agents: readonly [BattleAgent, BattleAgent],
  o: { effects?: EffectRegistry; data?: BattleData } = {},
): Simulation {
  return simulateBattle(s, agents, o.data ?? FX_DATA, { createRng: createTestRng, effects: o.effects });
}

type SlotChooser = (view: SideView, slot: 0 | 1, req: TurnRequest) => BattleAction;

/** An agent choosing one action per requested slot; replacements take the first able members. */
export function slotAgent(id: string, choose: SlotChooser): BattleAgent {
  return {
    id,
    chooseTurn: (view, req) => ({ actions: req.slots.map((slot) => choose(view, slot, req)) }),
    chooseReplacements: (view, req) => replacementOptions(view).slice(0, req.slots.length),
  };
}

/** Uses `m` (with an optional target) from every slot; Rests when it is not legal. */
export function always(id: string, m: FxMove, target?: SlotRef): BattleAgent {
  return slotAgent(id, (view, slot) => {
    const legal = legalActionsFromView(view, { slot });
    const ok = legal.some((a) => a.kind === 'move' && a.moveId === fxId(m));
    if (!ok) return { kind: 'rest', slot };
    return target ? { kind: 'move', slot, moveId: fxId(m), target } : { kind: 'move', slot, moveId: fxId(m) };
  });
}

/** Per-slot scripts: `script[slot][turn - 1]`, Rest when missing or illegal. */
export function scripted(
  id: string,
  script: (FxMove | [FxMove, SlotRef] | 'rest' | number)[][],
): BattleAgent {
  return slotAgent(id, (view, slot, req) => {
    const step = script[slot]?.[req.turn - 1];
    if (step === undefined || step === 'rest') return { kind: 'rest', slot };
    if (typeof step === 'number') return { kind: 'switch', slot, rosterIndex: step };
    const [m, target] = Array.isArray(step) ? step : [step, undefined];
    const legal = legalActionsFromView(view, { slot });
    if (!legal.some((a) => a.kind === 'move' && a.moveId === fxId(m))) return { kind: 'rest', slot };
    return target ? { kind: 'move', slot, moveId: fxId(m), target } : { kind: 'move', slot, moveId: fxId(m) };
  });
}

export const idle = (id = 'idle'): BattleAgent => slotAgent(id, (_v, slot) => ({ kind: 'rest', slot }));

/** A tank: huge HP and defences. */
export const wall = (uid: string, o: FxKindrelOptions = {}) =>
  fk(uid, { stats: { hp: 100000, def: 5000, spd: 5000 }, ...o });
