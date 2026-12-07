/** Fixtures for the battle features (track T13): Calls, combos, items, orbs, agents. */
import type {
  BattleAction,
  BattleAgent,
  BattleData,
  BattleKindrel,
  BattleRules,
  BattleSetup,
  CallDef,
  SideView,
  TurnCommand,
  TurnRequest,
} from '../../../../src/contracts/battle';
import {
  type CallId,
  type ComboId,
  callId,
  comboId,
  type ItemId,
  itemId,
  moveId,
} from '../../../../src/contracts/ids';
import type { ItemDef } from '../../../../src/contracts/item';
import type { EffectSpec, MoveDef, MoveTag, PlayerCombo } from '../../../../src/contracts/move';
import { replacementOptions, type Simulation, simulateBattle } from '../../../../src/engine/battle/core';
import type { BattleFeatureOptions } from '../../../../src/engine/battle/features';
import { FX } from '../helpers/effects';
import { CHART, kindrel, MOVES, RULES } from '../helpers/fixtures';
import { createTestRng } from '../helpers/testRng';

function move(id: string, o: Partial<MoveDef>): MoveDef {
  return {
    id: moveId(id),
    name: id,
    type: 'normal',
    category: 'physical',
    power: 40,
    accuracy: 100,
    priority: 0,
    target: 'foe',
    staminaTier: 'basic',
    tags: [] as MoveTag[],
    effects: [],
    learnTier: 1,
    requires: [],
    comboRole: 'attack',
    masteryTrack: 'power',
    variants: [],
    ...o,
  };
}

export const F_MOVES = {
  ...FX,
  jolt: move('jolt', { power: 20, priority: 2, tags: ['interrupt'] }),
  hammer: move('hammer', { power: 80, accuracy: null, staminaTier: 'advanced' }),
  pound: move('pound', { power: 80, accuracy: null, staminaTier: 'advanced' }),
  keen: move('keen', { power: 40, accuracy: null, effects: [{ kind: 'critStage', by: 1 }] }),
  flurry: move('flurry', { power: 20, accuracy: null, effects: [{ kind: 'multiHit', min: 3, max: 3 }] }),
  sapper: move('sapper', { power: 20, accuracy: null, effects: [{ kind: 'staminaDrain', amount: 30 }] }),
  wisp: move('wisp', { power: 40, accuracy: 50 }),
  /** A charge move: it charges for a turn, then resolves (track T13c). */
  heave: move('heave', { power: 80, accuracy: null, staminaTier: 'advanced', tags: ['charge'] }),
  /** A quick, cheap strike (priority +1). */
  quick: move('quick', { power: 30, accuracy: null, priority: 1, tags: ['contact'] }),
  /** A support move that raises the user's Attack. */
  rouse: move('rouse', {
    category: 'status',
    power: 0,
    accuracy: null,
    target: 'self',
    effects: [{ kind: 'stages', stat: 'atk', by: 2, self: true }],
  }),
  /** Powerful attacks of two types, and an attack of a third. */
  blast: move('blast', { power: 120, accuracy: null, staminaTier: 'powerful', type: 'fire' }),
  crush: move('crush', { power: 120, accuracy: null, staminaTier: 'powerful' }),
  smash: move('smash', { power: 110, accuracy: null, staminaTier: 'powerful' }),
  splash: move('splash', { power: 40, accuracy: null, type: 'water' }),
} as const;
export type FMove = keyof typeof F_MOVES;
export const fm = (m: FMove) => F_MOVES[m].id;

const call = (
  id: string,
  cpCost: number,
  target: CallDef['target'],
  effects: EffectSpec[],
  more: Partial<CallDef> = {},
): CallDef => ({
  id: callId(id),
  name: id,
  cpCost,
  timing: 'command',
  target,
  formats: ['singles', 'doubles'],
  effects,
  ...more,
});

export const CALLS = {
  analyse: call('analyse', 1, 'foe', [{ kind: 'reveal', moves: true, talents: true }]),
  focus: call('focus', 2, 'selfOrAlly', [{ kind: 'skipAccuracy' }]),
  rally: call('rally', 2, 'selfOrAlly', [{ kind: 'restoreStamina', amount: 30 }]),
  withdraw: call('withdraw', 1, 'self', [{ kind: 'waiveSwitchCost' }]),
  brace: call('brace', 2, 'selfOrAlly', [{ kind: 'damageTakenMul', mul: 0.7 }]),
  disrupt: call('disrupt', 2, 'foe', [{ kind: 'staminaCostAdd', add: 20 }, { kind: 'dropCharge' }]),
  counter: call('counter', 2, 'foe', [{ kind: 'dropCharge' }], {
    timing: 'reaction',
    trigger: { on: 'foeCharge' },
  }),
  recover: call('recover', 2, 'selfOrAlly', [{ kind: 'cure' }]),
  coordinate: call('coordinate', 3, 'ownSide', [{ kind: 'coordinate', fallbackMul: 1.15 }], {
    formats: ['doubles'],
  }),
  big: call('big', 5, 'selfOrAlly', [{ kind: 'restoreStamina', amount: 10 }]),
} as const;
export const cid = (c: keyof typeof CALLS): CallId => CALLS[c].id;

export const F_DATA: BattleData = {
  moves: new Map(Object.values(F_MOVES).map((m) => [m.id, m])),
  combos: new Map(),
  calls: new Map(Object.values(CALLS).map((c) => [c.id, c])),
  typeChart: CHART,
};

const item = (id: string, kind: ItemDef['kind'], effects: EffectSpec[]): ItemDef => ({
  id: itemId(id),
  name: id,
  kind,
  description: id,
  effects,
  consumable: true,
});
export const ITEMS = {
  tonic: item('tonic', 'healing', [{ kind: 'heal', num: 1, den: 2 }]),
  spark: item('spark-bottle', 'healing', [{ kind: 'revive', num: 1, den: 2 }]),
  orb: item('basic-orb', 'orb', []),
} as const;
export const ITEM_MAP: ReadonlyMap<ItemId, ItemDef> = new Map(Object.values(ITEMS).map((i) => [i.id, i]));

export const FEATURES: BattleFeatureOptions = {
  items: ITEM_MAP,
  capture: () => ({
    resistance: 1,
    orbQuality: 1,
    orbSpecialtyFits: false,
    classBonus: 0,
    trainerCapability: 1000,
    knowledge: 0,
  }),
};

/** A fixture combo of two moves (tier 1 unless given). */
export function combo(a: FMove, b: FMove, tier: PlayerCombo['tier'] = 1): PlayerCombo {
  return {
    comboId: comboId(`c${tier}-${fm(a)}-${fm(b)}`),
    name: `${a} ${b}`,
    components: [fm(a), fm(b)],
    tier,
    masteryPts: 0,
  };
}

export interface FKOptions {
  level?: number;
  moves?: FMove[];
  combos?: PlayerCombo[];
  stats?: BattleKindrel['stats'] extends infer S ? Partial<S> : never;
  hp?: number;
  stamina?: number;
  types?: BattleKindrel['types'];
  talents?: EffectSpec[][];
  expertise?: BattleKindrel['expertise'];
}

export function k(uid: string, o: FKOptions = {}): BattleKindrel {
  const base = kindrel(uid, {
    level: o.level,
    stats: o.stats as never,
    hp: o.hp,
    stamina: o.stamina,
    types: o.types as never,
    expertise: o.expertise,
  });
  return {
    ...base,
    moves: (o.moves ?? ['tap']).map((m) => ({ moveId: fm(m) })),
    combos: o.combos ?? [],
    talents: (o.talents ?? []).map((effects, i) => ({ id: `t-${uid}-${i}` as never, effects })),
  };
}

export function fSetup(
  a: BattleKindrel[],
  b: BattleKindrel[],
  o: {
    seed?: number;
    rules?: Partial<BattleRules>;
    calls?: [CallId[], CallId[]];
    items?: [Partial<Record<ItemId, number>>, Partial<Record<ItemId, number>>];
    format?: 'singles' | 'doubles';
    kind?: BattleSetup['kind'];
    wild?: boolean;
  } = {},
): BattleSetup {
  const format = o.format ?? 'singles';
  const ctl = format === 'doubles' ? ['x', 'x'] : ['x'];
  return {
    kind: o.kind ?? (o.wild ? 'wild' : 'trainer'),
    format,
    seed: o.seed ?? 1,
    sides: [
      {
        trainerId: 'me' as never,
        roster: a,
        controllers: ctl,
        callIds: o.calls?.[0] ?? [],
        items: o.items?.[0],
      },
      {
        ...(o.wild ? {} : { trainerId: 'them' as never }),
        roster: b,
        controllers: ctl,
        callIds: o.calls?.[1] ?? [],
        items: o.items?.[1],
      },
    ],
    environment: { weather: 'clear' },
    rules: { ...RULES, ...o.rules },
  };
}

export function fRun(s: BattleSetup, agents: readonly [BattleAgent, BattleAgent], data = F_DATA): Simulation {
  return simulateBattle(s, agents, data, { createRng: createTestRng, features: FEATURES });
}

type Plan = (view: SideView, req: TurnRequest) => TurnCommand;

/** An agent that plays `plan`; replacements take the first able members. */
export function planned(id: string, plan: Plan): BattleAgent {
  return {
    id,
    chooseTurn: (view, req) => plan(view, req),
    chooseReplacements: (view, req) => replacementOptions(view).slice(0, req.slots.length),
  };
}

/** Turn-indexed script of whole commands; Rest when the script runs out. */
export function script(id: string, turns: (TurnCommand | BattleAction | undefined)[]): BattleAgent {
  return planned(id, (_v, req) => {
    const t = turns[req.turn - 1];
    if (!t) return { actions: req.slots.map((slot) => ({ kind: 'rest', slot })) };
    return 'actions' in t ? t : { actions: [t] };
  });
}

export const rest = (slot: 0 | 1 = 0): BattleAction => ({ kind: 'rest', slot });
export const use = (m: FMove, slot: 0 | 1 = 0): BattleAction => ({ kind: 'move', slot, moveId: fm(m) });
export const useCombo = (c: PlayerCombo, slot: 0 | 1 = 0): BattleAction => ({
  kind: 'combo',
  slot,
  comboId: c.comboId as ComboId,
});
export const resting = (id: string) =>
  planned(id, (_v, req) => ({ actions: req.slots.map((slot) => rest(slot)) }));
export { MOVES };
