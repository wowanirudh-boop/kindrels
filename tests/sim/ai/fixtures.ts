/**
 * Test teams for the AI tiers (track T15). The form catalog is still empty, so teams are
 * made-up Kindrels with catalog moves, built the way T13's sweeps build them: one or two
 * types, base stats 60..110, four distinct catalog moves; some carry a catalog combo (both
 * components among their moves). Everything is seeded.
 */
import { CONTENT } from '../../../content/index';
import type {
  BattleAgent,
  BattleData,
  BattleFormat,
  BattleKindrel,
  BattleResult,
  BattleSetup,
  SideId,
} from '../../../src/contracts/battle';
import {
  type CallId,
  type ComboId,
  formId,
  type ItemId,
  itemId,
  type KindrelUid,
} from '../../../src/contracts/ids';
import type { ItemDef } from '../../../src/contracts/item';
import type { MoveDef, PlayerCombo } from '../../../src/contracts/move';
import type { Rng } from '../../../src/contracts/rng';
import type { AiTier } from '../../../src/contracts/trainer';
import { type AgentItems, type Beliefs, createAiAgent, makeBeliefs } from '../../../src/engine/ai';
import { STAMINA_POOL, simulateBattle, statsAt } from '../../../src/engine/battle/core';
import { presetIdFor, rulesFor } from '../../../src/engine/battle/features';
import { createRng } from '../../../src/engine/rng';

export const DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
};
const MOVES = [...CONTENT.moves.values()];
const TYPES = [...new Set(MOVES.map((m) => m.type))].sort();
const COMBOS = [...CONTENT.combos.values()];

export const TONIC: ItemDef = {
  id: itemId('test-tonic'),
  name: 'Test Tonic',
  kind: 'healing',
  description: 'Restores half of max HP.',
  effects: [{ kind: 'heal', num: 1, den: 2 }],
  consumable: true,
};
export const ITEM_DEFS: ReadonlyMap<ItemId, ItemDef> = new Map([[TONIC.id, TONIC]]);
export const BAG: Partial<Record<ItemId, number>> = { [TONIC.id]: 1 };

/** Every Call legal in the format. */
export function callsFor(format: BattleFormat): CallId[] {
  return [...CONTENT.calls.values()].filter((c) => c.formats.includes(format)).map((c) => c.id);
}

/** A made-up Kindrel with catalog moves; a third carry a catalog combo. */
export function madeUpKindrel(rng: Rng, uid: string, level: number): BattleKindrel {
  const t1 = rng.pick(TYPES);
  const t2 = rng.pick(TYPES);
  const pool = [...MOVES];
  const moves: MoveDef[] = [];
  const combos: PlayerCombo[] = [];
  if (rng.chance(1, 3)) {
    const c = rng.pick(COMBOS);
    for (const id of c.components) {
      const m = CONTENT.moves.get(id);
      if (m && !moves.includes(m)) moves.push(m);
    }
    combos.push({ comboId: c.id as ComboId, name: c.name, components: c.components, tier: 1, masteryPts: 0 });
  }
  while (moves.length < 4) {
    const m = pool.splice(rng.int(0, pool.length - 1), 1)[0] as MoveDef;
    if (!moves.includes(m)) moves.push(m);
  }
  const b = () => rng.int(60, 110);
  const stats = statsAt({ hp: b(), atk: b(), def: b(), spa: b(), spd: b(), spe: b() }, level);
  return {
    uid: uid as KindrelUid,
    formId: formId(`form-${uid}`),
    level,
    types: t1 === t2 ? [t1] : [t1, t2],
    stats,
    hp: stats.hp,
    status: null,
    stamina: STAMINA_POOL,
    staminaMax: STAMINA_POOL,
    moves: moves.map((m) => ({ moveId: m.id })),
    combos,
    talents: [],
    expertise: {},
  };
}

/** Same Kindrels on both sides (side 1's uids and forms renamed), so team strength cancels. */
export function mirrorSetup(
  seed: number,
  o: { size?: number; level?: number; format?: BattleFormat } = {},
): BattleSetup {
  const size = o.size ?? 6;
  const level = o.level ?? 50;
  const format = o.format ?? 'singles';
  const rng = createRng(seed).fork('team');
  const team = Array.from({ length: size }, (_, i) => madeUpKindrel(rng, `k${seed}-${i}`, level));
  const copy = (k: BattleKindrel): BattleKindrel => ({
    ...structuredClone(k),
    uid: `${k.uid}-b` as KindrelUid,
  });
  const ctl = format === 'doubles' ? ['a', 'a'] : ['a'];
  const calls = callsFor(format);
  return {
    kind: 'trainer',
    format,
    seed,
    sides: [
      { trainerId: 'a' as never, roster: team, controllers: ctl, callIds: calls, items: { ...BAG } },
      {
        trainerId: 'b' as never,
        roster: team.map(copy),
        controllers: ctl,
        callIds: calls,
        items: { ...BAG },
      },
    ],
    environment: { weather: 'clear' },
    rules: rulesFor(presetIdFor('trainer')),
  };
}

export const ITEMS: AgentItems = {
  defs: ITEM_DEFS,
  bag: BAG,
  policy: rulesFor(presetIdFor('trainer')).itemPolicy,
};

let shared: Beliefs | null = null;
export function beliefs(): Beliefs {
  shared ??= makeBeliefs(DATA);
  return shared;
}

export function tierAgent(tier: AiTier, id: string, seed: number, profile?: string): BattleAgent {
  return createAiAgent(id, {
    tier,
    data: DATA,
    items: ITEMS,
    seed,
    beliefs: beliefs(),
    ...(profile ? { profile } : {}),
  });
}

export function play(setup: BattleSetup, agents: readonly [BattleAgent, BattleAgent]) {
  return simulateBattle(setup, agents, DATA, { createRng, features: { items: ITEM_DEFS } });
}

export interface LadderResult {
  matches: number;
  /** Wins of the higher tier. */
  wins: number;
  losses: number;
  draws: number;
  /** Wins ÷ matches. */
  rate: number;
  errors: string[];
}

/**
 * `matches` seeded mirror matches of tier `hi` against tier `lo`; the higher tier takes side 0
 * in even matches and side 1 in odd ones.
 */
export function ladder(
  lo: AiTier,
  hi: AiTier,
  matches: number,
  o: {
    first?: number;
    size?: number;
    format?: BattleFormat;
    onResult?: (r: BattleResult, hiSide: SideId) => void;
  } = {},
): LadderResult {
  const out: LadderResult = { matches, wins: 0, losses: 0, draws: 0, rate: 0, errors: [] };
  for (let i = 0; i < matches; i++) {
    const seed = (o.first ?? 7_000_000) + i;
    const setup = mirrorSetup(seed, { size: o.size ?? 6, format: o.format ?? 'singles' });
    const hiSide: SideId = i % 2 === 0 ? 0 : 1;
    const a = tierAgent(hi, `t${hi}`, seed * 2 + 1);
    const b = tierAgent(lo, `t${lo}`, seed * 2 + 2);
    try {
      const { result } = play(setup, hiSide === 0 ? [a, b] : [b, a]);
      o.onResult?.(result, hiSide);
      if (result.winner === 'draw') out.draws++;
      else if (result.winner === hiSide) out.wins++;
      else out.losses++;
    } catch (e) {
      out.errors.push(`${seed}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  out.rate = out.wins / matches;
  return out;
}

/** A hand-made Kindrel with the given catalog moves. */
export function kindrelOf(
  uid: string,
  types: BattleKindrel['types'],
  moveIds: readonly string[],
  o: {
    level?: number;
    base?: number;
    hpPct?: number;
    stamina?: number;
    status?: BattleKindrel['status'];
  } = {},
): BattleKindrel {
  const level = o.level ?? 40;
  const b = o.base ?? 85;
  const stats = statsAt({ hp: b, atk: b, def: b, spa: b, spd: b, spe: b }, level);
  return {
    uid: uid as KindrelUid,
    formId: formId(`form-${uid}`),
    level,
    types,
    stats,
    hp: Math.max(1, Math.round((stats.hp * (o.hpPct ?? 100)) / 100)),
    status: o.status ?? null,
    stamina: o.stamina ?? STAMINA_POOL,
    staminaMax: STAMINA_POOL,
    moves: moveIds.map((id) => ({ moveId: id as never })),
    combos: [],
    talents: [],
    expertise: {},
  };
}

class Stop extends Error {}

/** The first view and command of `agent` (side 0) in a battle between these rosters. */
export function spot(
  agent: BattleAgent,
  a: BattleKindrel[],
  b: BattleKindrel[],
  o: {
    calls?: CallId[];
    items?: boolean;
    carryStamina?: boolean;
    format?: BattleFormat;
    rules?: Partial<BattleSetup['rules']>;
  } = {},
): {
  view: import('../../../src/contracts/battle').SideView;
  cmd: import('../../../src/contracts/battle').TurnCommand;
} {
  const format = o.format ?? 'singles';
  const ctl = format === 'doubles' ? ['a', 'a'] : ['a'];
  const setup: BattleSetup = {
    kind: 'trainer',
    format,
    seed: 1,
    sides: [
      {
        trainerId: 'a' as never,
        roster: a,
        controllers: ctl,
        callIds: o.calls ?? [],
        ...(o.items ? { items: { ...BAG } } : {}),
      },
      { trainerId: 'b' as never, roster: b, controllers: ctl, callIds: [] },
    ],
    environment: { weather: 'clear' },
    rules: { ...rulesFor(presetIdFor('trainer')), carryStamina: o.carryStamina ?? false, ...o.rules },
  };
  let got: ReturnType<typeof spot> | null = null;
  const probe: BattleAgent = {
    id: agent.id,
    chooseTurn(view, req, rng) {
      got = { view: structuredClone(view), cmd: agent.chooseTurn(view, req, rng) };
      throw new Stop();
    },
    chooseReplacements: (view, req, rng) => agent.chooseReplacements(view, req, rng),
  };
  const idle: BattleAgent = {
    id: 'idle',
    chooseTurn: (_v, req) => ({ actions: req.slots.map((slot) => ({ kind: 'rest', slot })) }),
    chooseReplacements: () => [],
  };
  try {
    play(setup, [probe, idle]);
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
  }
  if (!got) throw new Error('the agent was never asked');
  return got;
}

/** Catalog attacks of a type, strongest first. */
export function attacks(type: string): MoveDef[] {
  return MOVES.filter((m) => m.type === type && m.category !== 'status' && m.power > 0).sort(
    (x, y) => y.power - x.power || (x.id < y.id ? -1 : 1),
  );
}
