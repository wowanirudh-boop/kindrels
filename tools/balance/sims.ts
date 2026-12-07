/**
 * The balance simulations (track T25). Every function is deterministic in its arguments: the
 * teams, the agents and the battles draw from streams seeded by `seed` and the battle index.
 * Battles that throw are counted in `errors`, never fatal, so a run always completes.
 */
import { CONTENT } from '../../content/index';
import type {
  BattleAgent,
  BattleKindrel,
  BattleResult,
  BattleSetup,
  SideId,
} from '../../src/contracts/battle';
import type { FormDef } from '../../src/contracts/form';
import type { CallId, ComboId, FormId, MoveId } from '../../src/contracts/ids';
import type { PlayerCombo } from '../../src/contracts/move';
import type { Rng } from '../../src/contracts/rng';
import type { AiTier } from '../../src/contracts/trainer';
import { type Simulation, simulateBattle } from '../../src/engine/battle/core';
import type { BattleFeatureOptions } from '../../src/engine/battle/features';
import { combine32, createRng, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import {
  agent,
  BALANCE_DATA,
  balanceSetup,
  CATALOG_FORMS,
  callsFor,
  catalogTeam,
  ITEM_DEFS,
  poolOf,
  roleOf,
  stageClass,
} from './teams';

/** Wins and games; a draw counts half. */
export class Tally {
  games = 0;
  wins = 0;
  add(result: 'win' | 'loss' | 'draw'): void {
    this.games++;
    if (result === 'win') this.wins++;
    else if (result === 'draw') this.wins += 0.5;
  }
  get rate(): number {
    return this.games > 0 ? this.wins / this.games : 0;
  }
}

export function tallyOf<K>(m: Map<K, Tally>, key: K): Tally {
  let t = m.get(key);
  if (!t) {
    t = new Tally();
    m.set(key, t);
  }
  return t;
}

export const outcome = (r: BattleResult, side: SideId): 'win' | 'loss' | 'draw' =>
  r.winner === 'draw' ? 'draw' : r.winner === side ? 'win' : 'loss';

/**
 * Feature options applied to every battle of a run (T25b), e.g. `{ comboCap: 2 }` to measure an
 * owner rule before it is wired into the game. Set by `run.mjs --features`; empty by default.
 */
let runFeatures: BattleFeatureOptions = {};
export function setRunFeatures(f: BattleFeatureOptions): void {
  runFeatures = { ...f };
}

/** One battle; null (and an error recorded) when it throws. */
export function play(
  setup: BattleSetup,
  agents: readonly [BattleAgent, BattleAgent],
  errors: string[],
  features: BattleFeatureOptions = {},
): Simulation | null {
  try {
    return simulateBattle(setup, agents, BALANCE_DATA, {
      createRng,
      features: { items: ITEM_DEFS, ...runFeatures, ...features },
    });
  } catch (e) {
    errors.push(`${setup.seed}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

const seedOf = (seed: number, label: string, i: number) =>
  deriveSeed(combine32(seed >>> 0, fnv1a32(label)), i);

// ---- 1. form duels: type, role, stage and stat balance ---------------------------------------

export interface DuelOptions {
  /** Duels each form starts (it also defends in others' duels). */
  perForm: number;
  tier: AiTier;
  /** Completed regions: the band the duels are fought at. */
  k: number;
  seed: number;
  forms?: readonly FormDef[];
}

export interface DuelRun {
  battles: number;
  byForm: Map<FormId, Tally>;
  errors: string[];
}

/**
 * Every form fights `perForm` duels (one Kindrel a side, same role, same band position, so the
 * same level) against random forms of its pool: unevolved forms meet unevolved, evolved meet
 * evolved, legendaries meet legendaries. Each duel counts for both forms.
 */
export function formDuels(o: DuelOptions): DuelRun {
  const forms = o.forms ?? CATALOG_FORMS;
  const pools = new Map<string, FormDef[]>();
  for (const f of forms) {
    const p = pools.get(poolOf(f)) ?? [];
    p.push(f);
    pools.set(poolOf(f), p);
  }
  const out: DuelRun = { battles: 0, byForm: new Map(), errors: [] };
  let i = 0;
  for (const f of forms) {
    const pool = (pools.get(poolOf(f)) ?? []).filter((x) => x.id !== f.id);
    if (pool.length === 0) continue;
    for (let j = 0; j < o.perForm; j++, i++) {
      const s = seedOf(o.seed, 'duel', i);
      const rng = createRng(s);
      const g = rng.pick(pool);
      const team = (form: FormDef, p: string) =>
        catalogTeam({ members: [{ form: form.id }], k: o.k, role: 'route', relPos: 500, seed: s }, p);
      const side: SideId = i % 2 === 0 ? 0 : 1;
      const mine = team(f, 'x');
      const theirs = team(g, 'y');
      const setup = balanceSetup(side === 0 ? mine : theirs, side === 0 ? theirs : mine, s);
      const sim = play(setup, [agent(o.tier, 'a', s + 1), agent(o.tier, 'b', s + 2)], out.errors);
      if (!sim) continue;
      out.battles++;
      tallyOf(out.byForm, f.id).add(outcome(sim.result, side));
      tallyOf(out.byForm, g.id).add(outcome(sim.result, side === 0 ? 1 : 0));
    }
  }
  return out;
}

/** Aggregates per-form tallies by a key (a form with two types counts for both). */
export function groupBy(byForm: Map<FormId, Tally>, keys: (f: FormDef) => string[]): Map<string, Tally> {
  const out = new Map<string, Tally>();
  for (const [id, t] of byForm) {
    const f = CONTENT.forms.get(id);
    if (!f) continue;
    for (const k of keys(f)) {
      const g = tallyOf(out, k);
      g.games += t.games;
      g.wins += t.wins;
    }
  }
  return out;
}

export const byType = (d: DuelRun) => groupBy(d.byForm, (f) => [...f.types]);
export const byRole = (d: DuelRun) => groupBy(d.byForm, (f) => [roleOf(f)]);
export const byStage = (d: DuelRun) => groupBy(d.byForm, (f) => [stageClass(f)]);

// ---- 2. team battles: moves, type in teams, Calls ----------------------------------------------

export interface TeamOptions {
  battles: number;
  size: number;
  tier: AiTier;
  k: number;
  seed: number;
  /** Mirror teams (the same forms on both sides): team strength cancels. */
  mirror?: boolean;
  format?: 'singles' | 'doubles';
}

export interface MoveStat {
  /** Kindrels that carried it. */
  carried: number;
  /** Times used. */
  uses: number;
  /** Battles in which it was used, and how often the user's side won them. */
  usedIn: Tally;
}

export interface TeamRun {
  battles: number;
  /** Side-turns: one command per side per turn. */
  sideTurns: number;
  /** Calls used, by id (both sides). */
  calls: Map<CallId, number>;
  moves: Map<MoveId, MoveStat>;
  byType: Map<string, Tally>;
  meanTurns: number;
  turnLimit: number;
  /** Wins per side (a draw counts half to each). */
  sideWins: [number, number];
  errors: string[];
}

/** Evolved non-legendary catalog forms: what trainers field from the second region on. */
export const EVOLVED_FORMS = CATALOG_FORMS.filter((f) => poolOf(f) === 'evolved');

export function randomForms(rng: Rng, pool: readonly FormDef[], n: number): FormDef[] {
  const out: FormDef[] = [];
  while (out.length < n) {
    const f = rng.pick(pool);
    if (!out.includes(f)) out.push(f);
  }
  return out;
}

/** Random teams of evolved forms at a matched band (same role and position on both sides). */
export function teamBattles(o: TeamOptions): TeamRun {
  const out: TeamRun = {
    battles: 0,
    sideTurns: 0,
    calls: new Map(),
    moves: new Map(),
    byType: new Map(),
    meanTurns: 0,
    turnLimit: 0,
    sideWins: [0, 0],
    errors: [],
  };
  let turns = 0;
  for (let i = 0; i < o.battles; i++) {
    const s = seedOf(o.seed, `team:${o.tier}`, i);
    const rng = createRng(s);
    const fa = randomForms(rng, EVOLVED_FORMS, o.size);
    const fb = o.mirror ? fa : randomForms(rng, EVOLVED_FORMS, o.size);
    const spec = (forms: FormDef[]) => ({
      members: forms.map((f) => ({ form: f.id })),
      k: o.k,
      role: 'entrantB' as const,
      relPos: 900,
      seed: s,
      format: o.format ?? 'singles',
    });
    const a = catalogTeam(spec(fa), 'a');
    const b = catalogTeam(spec(fb), 'b');
    const sim = play(
      balanceSetup(a, b, s, { format: o.format ?? 'singles' }),
      [agent(o.tier, 'a', s + 1), agent(o.tier, 'b', s + 2)],
      out.errors,
    );
    if (!sim) continue;
    const r = sim.result;
    out.battles++;
    turns += r.turns;
    out.sideTurns += r.turns * 2;
    if (r.endReason === 'turnLimit') out.turnLimit++;
    for (const side of [0, 1] as const)
      for (const c of r.perSide[side].callsUsed) out.calls.set(c, (out.calls.get(c) ?? 0) + 1);
    const rosters: [BattleKindrel[], BattleKindrel[]] = [a, b];
    for (const side of [0, 1] as const) {
      const res = outcome(r, side);
      out.sideWins[side] += res === 'win' ? 1 : res === 'draw' ? 0.5 : 0;
      for (const k of rosters[side]) {
        for (const t of k.types) tallyOf(out.byType, t).add(res);
        for (const m of k.moves) moveStat(out.moves, m.moveId).carried++;
      }
      const used = new Set<MoveId>();
      for (const p of r.perKindrel)
        if (p.side === side)
          for (const u of p.moveUses) {
            moveStat(out.moves, u.moveId).uses++;
            used.add(u.moveId);
          }
      for (const id of used) moveStat(out.moves, id).usedIn.add(res);
    }
  }
  out.meanTurns = out.battles > 0 ? turns / out.battles : 0;
  return out;
}

function moveStat(m: Map<MoveId, MoveStat>, id: MoveId): MoveStat {
  let s = m.get(id);
  if (!s) {
    s = { carried: 0, uses: 0, usedIn: new Tally() };
    m.set(id, s);
  }
  return s;
}

// ---- 3. Calls -------------------------------------------------------------------------------

export interface CallRun {
  tier: AiTier;
  format: 'singles' | 'doubles';
  battles: number;
  sideTurns: number;
  /** Each Call's uses per side-turn. */
  share: Map<CallId, number>;
  /** All Calls per side-turn. */
  total: number;
  errors: string[];
}

/** Call use by AI tier: mirror catalog teams, every Call of the format on both sides. */
export function callUsage(
  tier: AiTier,
  battles: number,
  seed: number,
  format: 'singles' | 'doubles' = 'singles',
): CallRun {
  const t = teamBattles({ battles, size: 6, tier, k: 4, seed, mirror: true, format });
  const share = new Map<CallId, number>();
  let total = 0;
  for (const [id, n] of t.calls) {
    share.set(id, n / Math.max(1, t.sideTurns));
    total += n;
  }
  return {
    tier,
    format,
    battles: t.battles,
    sideTurns: t.sideTurns,
    share,
    total: total / Math.max(1, t.sideTurns),
    errors: t.errors,
  };
}

// ---- 4. combos ------------------------------------------------------------------------------

const RECIPES = [...CONTENT.combos.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
/** Recipes whose two components are both attacks: the only ones two allies can aim at one foe. */
export const ATTACK_PAIRS = RECIPES.filter((r) =>
  r.components.every((id) => {
    const m = CONTENT.moves.get(id);
    return m !== undefined && m.category !== 'status';
  }),
);

/** Two catalog combos per Kindrel; their four moves become its moves (the most combo-heavy loadout). */
export function giveCombos(roster: BattleKindrel[], rng: Rng, tier: 1 | 3 = 1): BattleKindrel[] {
  return roster.map((k) => {
    const pick: PlayerCombo[] = [];
    while (pick.length < 2) {
      const r = rng.pick(RECIPES);
      const ids = new Set([...pick.flatMap((c) => c.components), ...r.components]);
      if (pick.some((c) => c.comboId === r.id) || ids.size !== (pick.length + 1) * 2) continue;
      pick.push({ comboId: r.id as ComboId, name: r.name, components: r.components, tier, masteryPts: 0 });
    }
    return { ...k, moves: pick.flatMap((c) => c.components).map((moveId) => ({ moveId })), combos: pick };
  });
}

/** Partners split two catalog recipes between them (see `coordinateArm`). */
export function splitRecipes(roster: BattleKindrel[], rng: Rng, attackPairsOnly = false): BattleKindrel[] {
  const pool = attackPairsOnly ? ATTACK_PAIRS : RECIPES;
  const out = roster.map((k) => ({ ...k, combos: [] as PlayerCombo[] }));
  for (let i = 0; i + 1 < out.length; i += 2) {
    const picks: (typeof RECIPES)[number][] = [];
    while (picks.length < 2) {
      const r = rng.pick(pool);
      const ids = new Set([...picks.flatMap((x) => x.components), ...r.components]);
      if (ids.size === (picks.length + 1) * 2) picks.push(r);
    }
    for (const [half, k] of [out[i], out[i + 1]].entries()) {
      if (!k) continue;
      const parts = picks.map((r) => r.components[half] as MoveId);
      k.moves = parts.map((moveId) => ({ moveId }));
    }
  }
  return out;
}

const withCombos = (roster: BattleKindrel[], f: (c: PlayerCombo) => PlayerCombo | null): BattleKindrel[] =>
  roster.map((k) => ({ ...k, combos: k.combos.flatMap((c) => f(c) ?? []) }));

/** A reactive (tier 3, on a hit) copy of each combo. */
export const reactive = (r: BattleKindrel[]) =>
  withCombos(r, (c) => ({ ...c, tier: 3, trigger: { on: 'hit' } }));
/** The same tier-3 combos, used in sequence (no trigger): the control for `reactive`. */
export const sequential3 = (r: BattleKindrel[]) => withCombos(r, (c) => ({ ...c, tier: 3 }));
export const noCombos = (r: BattleKindrel[]) => withCombos(r, () => null);

export type ComboArm =
  | 'combosOnVsOff'
  | 'reactiveVsSequential'
  | 'reactiveVsOff'
  | 'cappedVsUncapped'
  | 'cappedOnVsOff';

export interface ComboArmRun {
  arm: ComboArm;
  tier: AiTier;
  battles: number;
  /** The tested side's result (side A in the arm's name). */
  tested: Tally;
  /** Combos per side-turn, tested side and other side. */
  comboShare: [number, number];
  /** Reactive combos that fired, per armed reactive combo (reactive arms only). */
  reactiveFired: number;
  errors: string[];
}

/**
 * Mirror catalog teams where every Kindrel carries two catalog combos; one side (alternating)
 * is changed by the arm. Combos vs combos is `cappedVsUncapped` at cap infinity: the plain mirror.
 */
export function comboArm(arm: ComboArm, tier: AiTier, battles: number, seed: number, cap = 2): ComboArmRun {
  const out: ComboArmRun = {
    arm,
    tier,
    battles: 0,
    tested: new Tally(),
    comboShare: [0, 0],
    reactiveFired: 0,
    errors: [],
  };
  let turns = 0;
  const combos: [number, number] = [0, 0];
  let armed = 0;
  for (let i = 0; i < battles; i++) {
    const s = seedOf(seed, `combo:${arm}:${tier}`, i);
    const rng = createRng(s);
    const forms = randomForms(rng, EVOLVED_FORMS, 6);
    const spec = {
      members: forms.map((f) => ({ form: f.id })),
      k: 4,
      role: 'entrantB' as const,
      relPos: 900,
      seed: s,
    };
    const tierOf = arm.startsWith('reactive') ? 3 : 1;
    const base = giveCombos(catalogTeam(spec, 't'), rng.fork('combos'), tierOf);
    const other: BattleKindrel[] = base.map((k) => ({ ...structuredClone(k), uid: `${k.uid}o` as never }));
    let tested: BattleKindrel[] = base;
    let rest: BattleKindrel[] = other;
    let features: BattleFeatureOptions = {};
    if (arm === 'combosOnVsOff') rest = noCombos(other);
    if (arm === 'reactiveVsSequential') {
      tested = reactive(base);
      rest = sequential3(other);
    }
    if (arm === 'reactiveVsOff') {
      tested = reactive(base);
      rest = noCombos(other);
    }
    // A cap applies to both sides, so the capped arms compare capped play with the same teams.
    if (arm === 'cappedOnVsOff') {
      rest = noCombos(other);
      features = { comboCap: cap };
    }
    if (arm === 'cappedVsUncapped') features = { comboCap: cap };
    const side: SideId = i % 2 === 0 ? 0 : 1;
    const setup = balanceSetup(side === 0 ? tested : rest, side === 0 ? rest : tested, s);
    const sim = play(setup, [agent(tier, 'a', s + 1), agent(tier, 'b', s + 2)], out.errors, features);
    if (!sim) continue;
    out.battles++;
    turns += sim.result.turns;
    out.tested.add(outcome(sim.result, side));
    for (const p of sim.result.perKindrel) {
      const n = p.comboUses.reduce((x, u) => x + u.count, 0);
      combos[p.side === side ? 0 : 1] += n;
    }
    for (const e of sim.events) {
      if (e.kind === 'combo' && e.trigger !== undefined) out.reactiveFired++;
    }
    if (arm.startsWith('reactive'))
      for (const cmds of sim.result.commandLog)
        for (const a of cmds[side].actions) if (a.kind === 'combo') armed++;
  }
  out.comboShare = [combos[0] / Math.max(1, turns), combos[1] / Math.max(1, turns)];
  out.reactiveFired = armed > 0 ? out.reactiveFired / armed : 0;
  return out;
}

export interface CoopRun {
  tier: AiTier;
  /** The tested side calls Coordinate whenever its Kindrels make a recipe or attack one foe, and it has the CP. */
  force: boolean;
  /** Partners split only attack-and-attack recipes. */
  attackPairsOnly: boolean;
  battles: number;
  /** The side allowed Coordinate. */
  tested: Tally;
  /** Coordinate Calls per side-turn of the tested side. */
  coordinateShare: number;
  /** Cooperative combos (recipe completed, ×1.2) per battle. */
  coopCombos: number;
  errors: string[];
}

/**
 * Doubles, mirror teams whose moves are catalog combo components: one side (alternating) may
 * call Coordinate, the other has every other Call. Measures how often the AI calls it, how many
 * cooperative combos land, and what it is worth.
 */
export function coordinateArm(
  tier: AiTier,
  battles: number,
  seed: number,
  force = false,
  attackPairsOnly = false,
): CoopRun {
  const out: CoopRun = {
    tier,
    force,
    attackPairsOnly,
    battles: 0,
    tested: new Tally(),
    coordinateShare: 0,
    coopCombos: 0,
    errors: [],
  };
  const all = callsFor('doubles');
  const without = all.filter((c) => c !== ('coordinate' as CallId));
  let turns = 0;
  let coords = 0;
  let coops = 0;
  for (let i = 0; i < battles; i++) {
    const s = seedOf(seed, `coop:${tier}:${attackPairsOnly}`, i);
    const rng = createRng(s);
    const forms = randomForms(rng, EVOLVED_FORMS, 6);
    const spec = {
      members: forms.map((f) => ({ form: f.id })),
      k: 4,
      role: 'entrantB' as const,
      relPos: 900,
      seed: s,
      format: 'doubles' as const,
    };
    // Partners (roster 2i and 2i+1) split two recipes: one knows both first components, the
    // other both second ones, and nothing else (catalog recipes are early moves the AI drops
    // for stronger ones). No owned combos: Coordinate matches catalog recipes by the moves alone.
    const base = splitRecipes(catalogTeam(spec, 't'), rng.fork('combos'), attackPairsOnly);
    const other: BattleKindrel[] = base.map((k) => ({ ...structuredClone(k), uid: `${k.uid}o` as never }));
    const side: SideId = i % 2 === 0 ? 0 : 1;
    const calls: [CallId[], CallId[]] = side === 0 ? [all, without] : [without, all];
    const setup = balanceSetup(side === 0 ? base : other, side === 0 ? other : base, s, {
      format: 'doubles',
      callIds: calls,
    });
    const agents: [BattleAgent, BattleAgent] = [agent(tier, 'a', s + 1), agent(tier, 'b', s + 2)];
    if (force) agents[side] = coordinating(agents[side]);
    const sim = play(setup, agents, out.errors);
    if (!sim) continue;
    out.battles++;
    turns += sim.result.turns;
    out.tested.add(outcome(sim.result, side));
    coords += sim.result.perSide[side].callsUsed.filter((c) => c === 'coordinate').length;
    coops += sim.events.filter((e) => e.kind === 'coopCombo').length;
  }
  out.coordinateShare = coords / Math.max(1, turns);
  out.coopCombos = coops / Math.max(1, out.battles);
  return out;
}

const COORDINATE = 'coordinate' as CallId;

/** True when two moves make a catalog recipe in either order (GDD v0.59). */
export function recipePair(a: MoveId, b: MoveId): boolean {
  return RECIPES.some(
    (r) =>
      (r.components[0] === a && r.components[1] === b) || (r.components[0] === b && r.components[1] === a),
  );
}

/**
 * The agent's command plus Coordinate whenever the side has the CP and no other Call, and its
 * two Kindrels either make a catalog recipe (either order, a support move included; a
 * self-target support is aimed at the ally, GDD v0.59) or both attack the same foe: a
 * measurement device for the cooperative bonus, not an AI.
 */
export function coordinating(inner: BattleAgent): BattleAgent {
  return {
    id: inner.id,
    chooseTurn(view, req, rng) {
      const cmd = inner.chooseTurn(view, req, rng);
      const def = CONTENT.calls.get(COORDINATE);
      if (cmd.call || !def || !view.own.callIds.includes(COORDINATE) || view.own.cp < def.cpCost) return cmd;
      const moves = cmd.actions.filter((a) => a.kind === 'move');
      const [x, y] = moves;
      if (moves.length !== 2 || !x || !y || x.kind !== 'move' || y.kind !== 'move' || x.slot === y.slot)
        return cmd;
      if (recipePair(x.moveId, y.moveId)) {
        const actions = cmd.actions.map((a) => {
          if (a.kind !== 'move') return a;
          const m = CONTENT.moves.get(a.moveId);
          const ally = a === x ? y : x;
          return m?.category === 'status' && m.target === 'self'
            ? { ...a, target: { side: view.side, slot: ally.slot } }
            : a;
        });
        return { ...cmd, actions, call: { callId: COORDINATE } };
      }
      if (x.target?.side === view.side || !x.target || !y.target || x.target.slot !== y.target.slot)
        return cmd;
      if (y.target.side === view.side) return cmd;
      return { ...cmd, call: { callId: COORDINATE } };
    },
    chooseReplacements: (view, req, rng) => inner.chooseReplacements(view, req, rng),
    ...(inner.observe
      ? { observe: (events: Parameters<NonNullable<BattleAgent['observe']>>[0]) => inner.observe?.(events) }
      : {}),
  };
}
