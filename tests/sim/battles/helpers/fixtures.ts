/** Battle fixtures: moves, Kindrels, setups and agents for the core's tests. */

import { CONTENT } from '../../../../content/index';
import type {
  BattleAction,
  BattleAgent,
  BattleData,
  BattleEvent,
  BattleKindrel,
  BattleRules,
  BattleSetup,
  SideView,
  TurnRequest,
} from '../../../../src/contracts/battle';
import type { StatKey } from '../../../../src/contracts/form';
import { formId, type KindrelUid, type MoveId, moveId, type TypeId } from '../../../../src/contracts/ids';
import type { MoveDef, MoveTag, StaminaTier } from '../../../../src/contracts/move';
import type { TypeChart } from '../../../../src/contracts/typechart';
import {
  legalActionsFromView,
  replacementOptions,
  type Simulation,
  STAMINA_POOL,
  simulateBattle,
  statsAt,
} from '../../../../src/engine/battle/core';
import { createTestRng } from './testRng';

export const CHART: TypeChart = CONTENT.typeChart;

function move(
  id: string,
  type: TypeId,
  power: number,
  tier: StaminaTier,
  more: Partial<Omit<MoveDef, 'id'>> = {},
): MoveDef {
  return {
    id: moveId(id),
    name: id,
    type,
    category: power > 0 ? 'physical' : 'status',
    power,
    accuracy: power > 0 ? 100 : null,
    priority: 0,
    target: power > 0 ? 'foe' : 'self',
    staminaTier: tier,
    tags: [] as MoveTag[],
    effects: [],
    learnTier: 1,
    requires: [],
    comboRole: 'attack',
    masteryTrack: 'power',
    variants: [],
    ...more,
  };
}

export const MOVES = {
  tap: move('tap', 'normal', 40, 'basic'),
  strike: move('strike', 'normal', 80, 'basic', { accuracy: null }),
  surge: move('surge', 'normal', 80, 'advanced'),
  blast: move('blast', 'normal', 120, 'powerful'),
  quick: move('quick', 'normal', 40, 'basic', { priority: 1 }),
  shell: move('shell', 'normal', 0, 'defensive', { tags: ['guard'] }),
  mend: move('mend', 'normal', 0, 'defensive', { tags: ['heal'] }),
  wild: move('wild', 'normal', 40, 'basic', { accuracy: 0 }),
  spark: move('spark', 'electric', 80, 'basic', { category: 'special' }),
} as const;
export type FixtureMove = keyof typeof MOVES;

export const DATA: BattleData = {
  moves: new Map(Object.values(MOVES).map((m) => [m.id, m])),
  combos: new Map(),
  calls: new Map(),
  typeChart: CHART,
};

export const mid = (m: FixtureMove): MoveId => MOVES[m].id;

export interface KindrelOptions {
  level?: number;
  types?: TypeId[];
  base?: number;
  moves?: FixtureMove[];
  stats?: Partial<Record<StatKey, number>>;
  hp?: number;
  stamina?: number;
  expertise?: Partial<Record<TypeId, number>>;
}

/** A Kindrel with every base stat equal (80 by default) and the given moves. */
export function kindrel(uid: string, o: KindrelOptions = {}): BattleKindrel {
  const level = o.level ?? 50;
  const b = o.base ?? 80;
  const stats = { ...statsAt({ hp: b, atk: b, def: b, spa: b, spd: b, spe: b }, level), ...o.stats };
  return {
    uid: uid as KindrelUid,
    formId: formId(`form-${uid}`),
    level,
    types: o.types ?? ['normal'],
    stats,
    hp: o.hp ?? stats.hp,
    status: null,
    stamina: o.stamina ?? STAMINA_POOL,
    staminaMax: STAMINA_POOL,
    moves: (o.moves ?? ['tap']).map((m) => ({ moveId: mid(m) })),
    combos: [],
    talents: [],
    expertise: o.expertise ?? {},
  };
}

export const RULES: BattleRules = {
  turnLimit: 150,
  canRun: false,
  canCapture: false,
  itemPolicy: { kind: 'none' },
  cp: { start: 2, max: 5, regenEveryTurns: 2, onFaint: 1, maxCallsPerTurn: 1 },
  teamPreview: false,
  actionsPerTurn: 1,
  objective: { kind: 'defeatAll' },
  carryStamina: false,
};

export function setup(
  a: BattleKindrel[],
  b: BattleKindrel[],
  seed = 1,
  rules: Partial<BattleRules> = {},
): BattleSetup {
  return {
    kind: 'trainer',
    format: 'singles',
    seed,
    sides: [
      { roster: a, controllers: ['a'], callIds: [] },
      { roster: b, controllers: ['b'], callIds: [] },
    ],
    environment: { weather: 'clear' },
    rules: { ...RULES, ...rules },
  };
}

type Chooser = (view: SideView, req: TurnRequest) => BattleAction;

/** An agent from a choice function; replacements take the first able bench member. */
export function agent(id: string, choose: Chooser, log?: BattleEvent[]): BattleAgent {
  return {
    id,
    chooseTurn: (view, req) => ({ actions: [choose(view, req)] }),
    chooseReplacements: (view) => [replacementOptions(view)[0] as number],
    observe: log ? (events) => log.push(...events) : undefined,
  };
}

/** Uses the given move while it is legal, else the first legal action. */
export function prefers(id: string, ...order: FixtureMove[]): BattleAgent {
  return agent(id, (view) => {
    const legal = legalActionsFromView(view);
    for (const m of order) {
      const hit = legal.find((a) => a.kind === 'move' && a.moveId === mid(m));
      if (hit) return hit;
    }
    return legal.find((a) => a.kind !== 'switch') as BattleAction;
  });
}

/** Always rests: a punching bag. */
export const rester = (id = 'rester'): BattleAgent => agent(id, () => ({ kind: 'rest', slot: 0 }));

/** A uniformly random legal action from the agent's own stream. */
export function randomAgent(id: string): BattleAgent {
  return {
    id,
    chooseTurn: (view, _req, rng) => ({ actions: [rng.pick(legalActionsFromView(view))] }),
    chooseReplacements: (view, _req, rng) => [rng.pick(replacementOptions(view))],
  };
}

export function run(
  s: BattleSetup,
  agents: readonly [BattleAgent, BattleAgent],
  order?: [0 | 1, 0 | 1],
): Simulation {
  return simulateBattle(s, agents, DATA, { createRng: createTestRng, collectOrder: order });
}

/** Events of one kind, typed loosely for assertions. */
export function ofKind(events: readonly BattleEvent[], kind: string): Record<string, unknown>[] {
  return events.filter((e) => e.kind === kind) as Record<string, unknown>[];
}
