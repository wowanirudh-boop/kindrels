/**
 * The shared decision machinery for tiers 2–4: the decision context, own and predicted foe
 * options, the payoff of one (own command, foe command) pair and the projection of a pair
 * onto the next turn's view. Everything works from the `SideView` alone, with the view
 * helpers (`forecast`, `fighterAt`) and the agent's beliefs; nothing draws randomness.
 *
 * Payoffs are in "HP per cent" units: foe HP lost counts for, own HP lost against, a
 * knockout adds `KO_VALUE`, and the effects of status moves, Calls, items and stamina are
 * converted into the same units by the heuristics below (tuning numbers, low confidence).
 */
import type {
  BattleAction,
  BattleData,
  CallDef,
  ExpectedOutcome,
  Forecast,
  OwnKindrelView,
  PublicKindrelView,
  SideId,
  SideView,
  SlotIndex,
  SlotRef,
  TurnCommand,
} from '../../contracts/battle';
import type { CallId, ComboId, ItemId } from '../../contracts/ids';
import type { ItemDef } from '../../contracts/item';
import type { EffectSpec, MoveDef } from '../../contracts/move';
import {
  legalActionsFromView,
  REGEN_ACTIVE,
  REGEN_REST,
  STAMINA_COST,
  STRAIN_RECOIL_DIVISOR,
  switchBlockFromView,
} from '../battle/core';
import type { EffectRegistry } from '../battle/effects/registry';
import { COOP_COMBO_POWER_MUL, comboCost, WITHDRAW_KIND } from '../battle/features';
import { FOLLOWING_WIND_SPEED_MUL, isBattleWeather, isTerrainId, WEATHER_TO_FIELD } from '../battle/field';
import { expectedDamage, type Fighter, fighterAt, legalCombosFromView, viewSpeed } from '../battle/view';
import type { Beliefs } from './beliefs';
import type { AgentMemory } from './memory';
import { planBonus, type ResolvedPlan } from './plan';
import type { ProfileWeights } from './profiles';
import { aiSwitchJustified } from './switchGate';

export type Call = NonNullable<TurnCommand['call']>;

/** Tuning numbers for the payoff (low confidence; the ladder test guards them). */
export const PAYOFF = Object.freeze({
  /** A knockout's worth beyond the HP it removes. */
  KO_VALUE: 30,
  /** Stamina below this starts to cost (budgeting). */
  STAMINA_COMFORT: 30,
  /** Payoff per stamina point below comfort. */
  STAMINA_WEIGHT: 0.3,
  /** Extra cost of ending a turn exhausted. */
  EXHAUSTED: 5,
  /** Tempo lost by a plain switch, divided by the profile's switching weight. */
  SWITCH_TEMPO: 4,
  /** Worth of one CP, divided by the profile's Call-use weight. */
  CP_VALUE: 4,
  /**
   * Worth of each HP per cent a heal item restores beyond the damage and knockout it averts
   * this turn. 0: NPCs spend their one-use items to save a Kindrel, not to top it up.
   */
  HEAL_ITEM_VALUE: 0,
  /**
   * Call overuse (T25): above this share of turns one Call starts to cost more, so no Call
   * becomes a habit; a big enough payoff (escaping or landing a knockout) still pays for it.
   */
  CALL_RATE_TARGET: 0.2,
  /** Payoff per unit of Call rate above the target, divided by the profile's Call-use weight. */
  CALL_OVERUSE: 600,
  /**
   * Lasting status effects (T25b, balance proposal P4): own stat raises, weather, terrain and
   * own side conditions are worth their forecast change in the user's best hit on the foe and
   * the foe's best hit on the user, counted for this many future turns. The one-turn payoff
   * alone cannot see a benefit that starts next turn, so the AI never set up.
   */
  SETUP_HORIZON: 1.5,
  /** Worth per horizon turn of making the user faster than the foe it was slower than. */
  SPEED_FLIP: 6,
});

/** The decision context: one per decision. */
export interface Ctx {
  view: SideView;
  data: BattleData;
  beliefs: Beliefs;
  forecast: Forecast;
  profile: ProfileWeights;
  memory: AgentMemory;
  registry: EffectRegistry;
  me: SideId;
  foe: SideId;
  /** The trainer's game plan (track LEADERS-CORE); absent: no plan term anywhere. */
  plan?: ResolvedPlan;
}

/** One slot's option: an action, sometimes with the Call it needs (Withdraw). */
export interface Option {
  slot: SlotIndex;
  action: BattleAction;
  call?: Call;
}

export const foeOf = (s: SideId): SideId => (s === 0 ? 1 : 0);

export function moveIsGuard(m: MoveDef | undefined): boolean {
  return m?.effects.some((e) => e.kind === 'volatile' && e.status === 'guarding' && e.self === true) ?? false;
}

/** The view after own side switches `slot` to the bench member `incoming`. */
export function withOwnActive(view: SideView, slot: SlotIndex, incoming: OwnKindrelView): SideView {
  const active = view.own.active.slice();
  const old = active[slot];
  active[slot] = { ...incoming, stages: {}, volatiles: [] };
  const bench = view.own.bench.filter((b) => b.rosterIndex !== incoming.rosterIndex);
  if (old) bench.push(old);
  return { ...view, own: { ...view.own, active, bench } };
}

/** The view after the foe switches `slot` to the revealed bench member `incoming`. */
export function withFoeActive(view: SideView, slot: SlotIndex, incoming: PublicKindrelView): SideView {
  const active = view.foe.active.slice();
  const old = active[slot];
  active[slot] = { ...incoming, stages: {}, volatiles: [] };
  const revealedBench = view.foe.revealedBench.filter((b) => b.uid !== incoming.uid);
  if (old) revealedBench.push(old);
  return { ...view, foe: { ...view.foe, active, revealedBench } };
}

/** A copy of own active `slot` with its Kindrel changed. */
function patchOwn(view: SideView, slot: SlotIndex, patch: (o: OwnKindrelView) => OwnKindrelView): SideView {
  const cur = view.own.active[slot];
  if (!cur) return view;
  const active = view.own.active.slice();
  active[slot] = patch(cur);
  return { ...view, own: { ...view.own, active } };
}

function healed(o: OwnKindrelView, num: number, den: number): OwnKindrelView {
  const max = o.kindrel.stats.hp;
  const hp = Math.min(max, o.kindrel.hp + Math.floor((max * num) / den));
  return { ...o, kindrel: { ...o.kindrel, hp }, hpPct: Math.floor((hp * 100) / max) };
}

// ---- options ---------------------------------------------------------------------------

export interface OptionRules {
  switches: boolean;
  combos: boolean;
  items: boolean;
  withdraw: boolean;
  statusMoves: boolean;
}

const callCost = (ctx: Ctx, def: CallDef) =>
  ctx.view.own.callCosts?.find((call) => call.callId === def.id)?.cp ?? def.cpCost;

/** A Call in `callIds` whose effects include `kind`, affordable now and legal in this format. */
export function findCall(ctx: Ctx, kind: string): { id: CallId; cost: number } | null {
  for (const id of ctx.view.own.callIds) {
    const def = ctx.data.calls.get(id);
    if (def?.timing !== 'command' || !def.formats.includes(ctx.view.format)) continue;
    const cost = callCost(ctx, def);
    if (cost > ctx.view.own.cp) continue;
    if (def.effects.some((e) => e.kind === kind)) return { id, cost };
  }
  return null;
}

function foeRefs(ctx: Ctx): SlotRef[] {
  const out: SlotRef[] = [];
  ctx.view.foe.active.forEach((f, s) => {
    if (f && f.hpPct > 0) out.push({ side: ctx.foe, slot: s as SlotIndex });
  });
  return out;
}

function aimsAtFoe(m: MoveDef): boolean {
  return m.target === 'foe' || m.target === 'anyOther' || m.target === 'randomFoe';
}

/** Every option for own `slot` the rules allow. */
export function ownOptions(ctx: Ctx, slot: SlotIndex, r: OptionRules): Option[] {
  const { view, data } = ctx;
  const me = view.own.active[slot];
  if (!me || me.kindrel.hp <= 0) return [];
  if (me.charging) return [{ slot, action: { ...me.charging, slot } }];
  const out: Option[] = [];
  for (const a of legalActionsFromView(view, { slot, data })) {
    if (a.kind === 'switch' && !(r.switches && switchAllowed(ctx, slot, a.rosterIndex))) continue;
    if (a.kind === 'move' && !r.statusMoves && data.moves.get(a.moveId)?.category === 'status') continue;
    out.push({ slot, action: a });
  }
  if (r.combos)
    for (const a of legalCombosFromView(view, slot, data, ctx.memory.combos, ctx.registry))
      out.push({ slot, action: a });
  if (r.items && view.own.itemUsesLeft !== 0)
    for (const d of ctx.memory.usableItems()) {
      if (view.own.itemsLeft && (view.own.itemsLeft[d.id] ?? 0) <= 0) continue;
      const heal = d.effects.find((e) => e.kind === 'heal');
      if (heal && me.kindrel.hp < me.kindrel.stats.hp)
        out.push({ slot, action: { kind: 'item', itemId: d.id, target: { side: ctx.me, slot } } });
      if (d.effects.some((e) => e.kind === 'revive'))
        for (const b of view.own.bench)
          if (b.kindrel.hp <= 0)
            out.push({ slot, action: { kind: 'item', itemId: d.id, target: b.rosterIndex } });
    }
  if (r.withdraw && !me.volatiles.includes('bound') && !switchBlockFromView(view, slot)) {
    const w = findCall(ctx, WITHDRAW_KIND);
    if (w)
      for (const b of view.own.bench) {
        if (b.kindrel.hp <= 0 || !switchAllowed(ctx, slot, b.rosterIndex)) continue;
        const best = bestIncomingMove(ctx, slot, b);
        if (best)
          out.push({
            slot,
            action: best,
            call: { callId: w.id, withdraw: { kind: 'switch', slot, rosterIndex: b.rosterIndex } },
          });
      }
  }
  return out;
}

/** The AI switch gate (v0.64): a switch to `rosterIndex` must answer a real threat. */
function switchAllowed(ctx: Ctx, slot: SlotIndex, rosterIndex: number): boolean {
  const b = ctx.view.own.bench.find((x) => x.rosterIndex === rosterIndex);
  return b !== undefined && aiSwitchJustified(ctx, slot, b);
}

/** The incoming Kindrel's best affordable attack after a Withdraw switch (its own costs). */
export function bestIncomingMove(ctx: Ctx, slot: SlotIndex, b: OwnKindrelView): BattleAction | null {
  const v = withOwnActive(ctx.view, slot, b);
  const targets = foeRefs(ctx);
  let best: BattleAction | null = null;
  let bestDmg = 0;
  for (const { moveId, cost } of b.moveCosts) {
    if (cost > b.kindrel.stamina) continue;
    const m = ctx.data.moves.get(moveId);
    if (!m || m.category === 'status') continue;
    for (const t of targets) {
      const d = expectedDamage(v, { side: ctx.me, slot }, moveId, t, ctx.data, ctx.beliefs.priors);
      if (d > bestDmg) {
        bestDmg = d;
        best =
          ctx.view.format === 'doubles' && aimsAtFoe(m)
            ? { kind: 'move', slot, moveId, target: t }
            : { kind: 'move', slot, moveId };
      }
    }
  }
  return best;
}

/** What the foe in `slot` is believed able to do (moves it can afford, Rest, revealed switches). */
export function foeOptions(ctx: Ctx, slot: SlotIndex, switches: boolean): BattleAction[] {
  const { view, data } = ctx;
  const f = view.foe.active[slot];
  if (!f || f.hpPct <= 0) return [];
  const out: BattleAction[] = [];
  const ownTargets: SlotRef[] = [];
  view.own.active.forEach((o, s) => {
    if (o && o.kindrel.hp > 0) ownTargets.push({ side: ctx.me, slot: s as SlotIndex });
  });
  for (const id of ctx.beliefs.foeMoves(f)) {
    const m = data.moves.get(id);
    if (!m) continue;
    if (STAMINA_COST[m.staminaTier] > f.staminaPct) continue;
    if (m.category === 'status' && !moveIsGuard(m)) continue;
    if (view.format === 'doubles' && aimsAtFoe(m))
      for (const t of ownTargets) out.push({ kind: 'move', slot, moveId: id, target: t });
    else out.push({ kind: 'move', slot, moveId: id });
  }
  if (out.length === 0 || f.staminaPct < 20) out.push({ kind: 'rest', slot });
  if (switches && !f.volatiles.includes('bound') && foeMaySwitch(view, slot))
    for (const b of view.foe.revealedBench) if (b.hpPct > 0) out.push(foeSwitch(slot, b.uid));
  return out;
}

/**
 * Whether the foe in `slot` may switch by choice now (v0.64 limits), from what the field shows:
 * its switches used and the turns since that Kindrel came out (PERFBAL, from SWITCH-K: the
 * prediction used to expect switches the rules forbid). No limit data: it may.
 */
export function foeMaySwitch(view: SideView, slot: SlotIndex): boolean {
  const lim = view.foe.switchLimit;
  if (!lim) return true;
  return lim.left > 0 && (lim.settling[slot] ?? 0) <= 0;
}

/** A predicted foe switch to the revealed bench member `uid` (see `foeIncoming`). */
export function foeSwitch(slot: SlotIndex, uid: string): BattleAction {
  return { kind: 'switch', slot, rosterIndex: -1, ...{ uid } } as BattleAction;
}

/**
 * A predicted foe switch never reaches the engine, and the agent does not know the foe's
 * roster indices, so it names the incoming revealed bench member by an extra `uid` field
 * (`rosterIndex` is -1). This reads it back.
 */
function foeIncoming(view: SideView, a: BattleAction): PublicKindrelView | undefined {
  const uid = (a as { uid?: string }).uid;
  return uid === undefined ? undefined : view.foe.revealedBench.find((b) => b.uid === uid);
}

// ---- effect heuristics -------------------------------------------------------------------

const STATUS_VALUE: Record<string, number> = {
  sleep: 22,
  paralysis: 12,
  burn: 12,
  frostbite: 10,
  poison: 10,
  venom: 14,
};
const VOLATILE_VALUE: Record<string, number> = { confused: 7, bound: 4, provoked: 5, drawFire: 3 };

const STAGE_CAP = 6;

/**
 * The view after a status move's lasting effects (own stat raises, weather, terrain, own side
 * conditions), or null when it has none that change anything. Chance effects are left out.
 */
export function lastingView(ctx: Ctx, v: SideView, user: Fighter, m: MoveDef): SideView | null {
  if (m.category !== 'status' || !user.own) return null;
  let out = v;
  let changed = false;
  for (const e of m.effects) {
    if (((e.chance as number | undefined) ?? 100) < 100) continue;
    const self = e.self === true || m.target === 'self';
    if (e.kind === 'stages' && self && (e.by as number) > 0) {
      const stat = e.stat as string;
      out = patchOwn(out, user.ref.slot, (o) => {
        const cur = (o.stages as Record<string, number | undefined>)[stat] ?? 0;
        const next = Math.min(STAGE_CAP, cur + (e.by as number));
        if (next !== cur) changed = true;
        return { ...o, stages: { ...o.stages, [stat]: next } };
      });
    } else if (e.kind === 'terrain' && isTerrainId(e.terrain) && out.field.terrain !== e.terrain) {
      out = { ...out, field: { ...out.field, terrain: e.terrain } };
      changed = true;
    } else if (e.kind === 'weather' && isBattleWeather(e.weather)) {
      const w = WEATHER_TO_FIELD[e.weather];
      if (out.field.weather !== w) {
        out = { ...out, field: { ...out.field, weather: w } };
        changed = true;
      }
    } else if (e.kind === 'sideCondition' && e.side === 'own') {
      const c = e.condition as string;
      const conds = out.field.sideConditions[ctx.me];
      if (conds[c] === undefined) {
        const sc = out.field.sideConditions.slice() as SideView['field']['sideConditions'];
        sc[ctx.me] = { ...conds, [c]: 1 };
        out = { ...out, field: { ...out.field, sideConditions: sc } };
        changed = true;
      }
    }
  }
  return changed ? out : null;
}

/** The best expected hit, in per cent of the target's maximum HP, of `from`'s moves on `to`. */
function bestHitPct(ctx: Ctx, v: SideView, from: SlotRef, to: SlotRef, moves: readonly string[]): number {
  const target = fighterAt(v, to, ctx.beliefs.priors);
  if (!target || target.maxHp <= 0) return 0;
  let best = 0;
  for (const id of moves) {
    const m = ctx.data.moves.get(id as MoveDef['id']);
    if (!m || m.category === 'status') continue;
    best = Math.max(best, expectedDamage(v, from, m.id, to, ctx.data, ctx.beliefs.priors));
  }
  return (best * 100) / target.maxHp;
}

function speedWith(v: SideView, f: Fighter, side: SideId): number {
  const wind = v.field.sideConditions[side]?.followingWind !== undefined;
  return viewSpeed(f) * (wind ? FOLLOWING_WIND_SPEED_MUL : 1);
}

/**
 * The future worth of a status move's lasting effects (see `PAYOFF.SETUP_HORIZON`), before the
 * profile and safety weights: the gain in the user's best hit on `target`, the fall in the
 * target's best hit on the user (which can be negative when the field helps the foe), and a
 * speed flip. `after` is `lastingView`'s result.
 */
export function lastingWorth(ctx: Ctx, v: SideView, after: SideView, user: Fighter, target: Fighter): number {
  const ownMoves = user.moves.map((x) => x.moveId as string);
  const foeMoves = ctx.beliefs.foeMoves(target.view) as readonly string[];
  const userAfter = fighterAt(after, user.ref, ctx.beliefs.priors) as Fighter;
  const offence =
    bestHitPct(ctx, after, user.ref, target.ref, ownMoves) -
    bestHitPct(ctx, v, user.ref, target.ref, ownMoves);
  const defence =
    bestHitPct(ctx, v, target.ref, user.ref, foeMoves) -
    bestHitPct(ctx, after, target.ref, user.ref, foeMoves);
  const foeSpeed = speedWith(v, target, ctx.foe);
  const flip =
    speedWith(v, user, ctx.me) <= foeSpeed && speedWith(after, userAfter, ctx.me) > foeSpeed
      ? PAYOFF.SPEED_FLIP
      : 0;
  return PAYOFF.SETUP_HORIZON * (offence + defence + flip);
}

/**
 * `lastingWorth` memoised per view: the search scores the same status move from the same view
 * many times in one decision (once per predicted foe command). Views are never mutated, so a
 * weak map keyed by the view object is safe; the cached value depends only on the view, the
 * move, the slots and the agent's beliefs.
 */
const LASTING_CACHE = new WeakMap<SideView, WeakMap<Beliefs, Map<string, number>>>();

function cachedLastingWorth(
  ctx: Ctx,
  v: SideView,
  after: SideView,
  user: Fighter,
  target: Fighter,
  m: MoveDef,
): number {
  let byBeliefs = LASTING_CACHE.get(v);
  if (!byBeliefs) {
    byBeliefs = new WeakMap();
    LASTING_CACHE.set(v, byBeliefs);
  }
  let map = byBeliefs.get(ctx.beliefs);
  if (!map) {
    map = new Map();
    byBeliefs.set(ctx.beliefs, map);
  }
  const key = `${m.id}|${user.ref.side}:${user.ref.slot}|${target.ref.side}:${target.ref.slot}`;
  let w = map.get(key);
  if (w === undefined) {
    w = lastingWorth(ctx, v, after, user, target);
    map.set(key, w);
  }
  return w;
}

/** The value of a move's non-damage effects, from `user` (own) on `target`. */
function effectValue(ctx: Ctx, v: SideView, user: Fighter, target: Fighter | null, m: MoveDef): number {
  const p = ctx.profile;
  let total = 0;
  const foeThreat = target ? 1 - target.hp / Math.max(1, target.maxHp) : 0;
  const safety = Math.max(0, Math.min(1, user.hp / Math.max(1, user.maxHp) - 0.25));
  const after = target ? lastingView(ctx, v, user, m) : null;
  if (after && target) total += cachedLastingWorth(ctx, v, after, user, target, m) * p.setup * safety;
  for (const e of m.effects) {
    const chance = ((e.chance as number | undefined) ?? 100) / 100;
    const self = e.self === true || m.target === 'self' || m.target === 'selfOrAlly' || m.target === 'ally';
    // Lasting effects already valued by `lastingWorth` (a status move's certain effects).
    if (after && chance === 1 && isLasting(e, self)) continue;
    switch (e.kind) {
      case 'stages': {
        const by = e.by as number;
        const stat = e.stat as string;
        const who = self ? user : target;
        if (!who) break;
        const cur = (who.stages as Record<string, number | undefined>)[stat] ?? 0;
        const room = by > 0 ? Math.max(0, 6 - cur) : Math.max(0, 6 + cur);
        const n = Math.min(Math.abs(by), room);
        if (self && by > 0) {
          const offence = stat === 'atk' || stat === 'spa';
          const per = offence ? 6 : stat === 'spe' ? 4 : 3;
          total += chance * n * per * p.setup * safety * Math.max(0, 1 - Math.abs(cur) / 4);
        } else if (self && by < 0) total -= chance * n * 2.5;
        else if (!self && by < 0) total += chance * n * 3.5 * p.status * (1 - foeThreat * 0.5);
        break;
      }
      case 'inflict': {
        if (self || !target || target.view.status !== null) break;
        total += chance * (STATUS_VALUE[e.status as string] ?? 10) * p.status * (1 - foeThreat * 0.6);
        break;
      }
      case 'volatile': {
        const s = e.status as string;
        if (s === 'guarding') break;
        if (self || !target || target.view.volatiles.includes(s as never)) break;
        if (s === 'flinch') total += viewSpeed(user) > viewSpeed(target) ? chance * 8 : 0;
        else total += chance * (VOLATILE_VALUE[s] ?? 3) * p.status;
        break;
      }
      case 'heal': {
        if (m.category !== 'status') break;
        const missing = 100 - (user.hp * 100) / Math.max(1, user.maxHp);
        total += Math.min(missing, ((e.num as number) * 100) / (e.den as number)) * p.stall;
        break;
      }
      case 'cure':
        if (self && user.view.status) total += (STATUS_VALUE[user.view.status] ?? 10) * p.stall;
        break;
      case 'weather':
      case 'terrain':
        total += 3 * p.setup;
        break;
      case 'sideCondition': {
        const own = e.side === 'own';
        const side = own ? ctx.me : ctx.foe;
        if (v.field.sideConditions[side][e.condition as string] !== undefined) break;
        total += own ? 5 * p.setup : Math.max(0, v.foe.rosterSize - 1) * 2 * p.setup;
        break;
      }
      case 'restoreStamina':
        total += ((e.amount as number) / 4) * p.stall;
        break;
      case 'staminaDrain':
        total += (chance * (e.amount as number)) / 5;
        break;
      case 'guardAlly':
        if (v.format === 'doubles') total += 4;
        break;
      default:
        break;
    }
  }
  return total;
}

function isLasting(e: EffectSpec, self: boolean): boolean {
  return (
    (e.kind === 'stages' && self && (e.by as number) > 0) ||
    e.kind === 'weather' ||
    e.kind === 'terrain' ||
    (e.kind === 'sideCondition' && e.side === 'own')
  );
}

function staminaValue(s: number): number {
  return -PAYOFF.STAMINA_WEIGHT * Math.max(0, PAYOFF.STAMINA_COMFORT - s) - (s <= 0 ? PAYOFF.EXHAUSTED : 0);
}

// ---- payoff ------------------------------------------------------------------------------

export interface PairResult {
  value: number;
  /** The view the forecast ran on (switches, items and Calls applied). */
  view: SideView;
  outcome: ExpectedOutcome;
  /** Own stamina after the turn, per active slot of `view`. */
  stamina: number[];
}

/** What the own command changes before moves run: switches, items, Recover and Rally. */
function preMoves(ctx: Ctx, own: TurnCommand): { v: SideView; brace: Set<SlotIndex>; bonus: number } {
  let v = ctx.view;
  let bonus = 0;
  const brace = new Set<SlotIndex>();
  for (const a of own.actions) {
    if (a.kind === 'switch') {
      const b = v.own.bench.find((x) => x.rosterIndex === a.rosterIndex);
      if (b) v = withOwnActive(v, a.slot, b);
      bonus -= PAYOFF.SWITCH_TEMPO / Math.max(0.25, ctx.profile.switching);
    } else if (a.kind === 'item') {
      const def = ctx.memory.items?.defs.get(a.itemId as ItemId) as ItemDef | undefined;
      const heal = def?.effects.find((e) => e.kind === 'heal');
      if (heal && typeof a.target === 'object') {
        const before = v.own.active[a.target.slot];
        v = patchOwn(v, a.target.slot, (o) => healed(o, heal.num as number, heal.den as number));
        const after = v.own.active[a.target.slot];
        if (before && after)
          bonus +=
            (PAYOFF.HEAL_ITEM_VALUE * (after.kindrel.hp - before.kindrel.hp) * 100 * ctx.profile.stall) /
            after.kindrel.stats.hp;
      }
      const revive = def?.effects.find((e) => e.kind === 'revive');
      if (revive) bonus += ((revive.num as number) * 100) / (revive.den as number) + PAYOFF.KO_VALUE * 0.8;
      bonus -= 3; // the item is spent
    }
  }
  const c = own.call;
  if (c) {
    const def = ctx.data.calls.get(c.callId);
    if (def) {
      const over = Math.max(
        0,
        ctx.memory.callRateIfUsed(def.id, ctx.view.field.turn) - PAYOFF.CALL_RATE_TARGET,
      );
      bonus -=
        (def.cpCost * PAYOFF.CP_VALUE + over * PAYOFF.CALL_OVERUSE) / Math.max(0.25, ctx.profile.callUse);
      if (c.withdraw?.kind === 'switch') {
        const w = c.withdraw;
        const b = v.own.bench.find((x) => x.rosterIndex === w.rosterIndex);
        if (b) v = withOwnActive(v, w.slot, b);
      }
      const slot = c.target && c.target.side === ctx.me ? c.target.slot : null;
      for (const e of def.effects as EffectSpec[]) {
        if (slot === null) break;
        if (e.kind === 'cure') {
          const st = v.own.active[slot]?.status;
          if (st) {
            bonus += (STATUS_VALUE[st] ?? 10) * 0.8;
            v = patchOwn(v, slot, (o) => ({ ...o, status: null, kindrel: { ...o.kindrel, status: null } }));
          }
        } else if (e.kind === 'restoreStamina') {
          const amt = e.amount as number;
          v = patchOwn(v, slot, (o) => {
            const st = Math.min(o.kindrel.staminaMax, o.kindrel.stamina + amt);
            return { ...o, kindrel: { ...o.kindrel, stamina: st } };
          });
        } else if (e.kind === 'damageTakenMul') brace.add(slot);
      }
      bonus += callExtras(ctx, def.effects as EffectSpec[], own, c);
    }
  }
  return { v, brace, bonus };
}

/** Calls whose worth the forecast cannot see: Disrupt, Analyse, Coordinate. */
function callExtras(ctx: Ctx, effects: readonly EffectSpec[], own: TurnCommand, c: Call): number {
  let bonus = 0;
  const foe = c.target && c.target.side === ctx.foe ? ctx.view.foe.active[c.target.slot] : null;
  for (const e of effects) {
    if (e.kind === 'staminaCostAdd' && foe) bonus += foe.staminaPct <= 35 ? 6 : 1.5;
    else if (e.kind === 'reveal' && foe)
      bonus += ctx.view.field.turn <= 3 && foe.revealedMoves.length < 3 ? 4 * ctx.profile.callUse : 0;
    else if (e.kind === 'coordinate') bonus += coordinateWorth(ctx, own, e);
  }
  return bonus;
}

type MoveAction = Extract<BattleAction, { kind: 'move' }>;

/** True when moves `a` and `b` make a catalog recipe or an owned combo, in either order (GDD v0.59). */
export function isCoopRecipe(ctx: Ctx, a: string, b: string): boolean {
  const pair = (c: readonly string[]) => (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a);
  for (const c of ctx.data.combos.values()) if (pair(c.components)) return true;
  for (const o of ctx.view.own.active)
    for (const c of o?.kindrel.combos ?? []) if (pair(c.components)) return true;
  return false;
}

/** The two allies' moves this command, if both slots use a move. */
function allyMoves(own: TurnCommand): [MoveAction, MoveAction] | null {
  const moves = own.actions.filter((a): a is MoveAction => a.kind === 'move');
  if (moves.length !== 2 || moves[0]?.slot === moves[1]?.slot) return null;
  return [moves[0] as MoveAction, moves[1] as MoveAction];
}

/**
 * The command with Coordinate for a cooperative combo (GDD v0.59), or null when its two moves
 * make no recipe: a self-target support component is aimed at the ally, so its effect helps
 * the partner whose hit completes the recipe.
 */
export function coopCommand(ctx: Ctx, cmd: TurnCommand, callId: CallId): TurnCommand | null {
  const pair = allyMoves(cmd);
  if (!pair || !isCoopRecipe(ctx, pair[0].moveId, pair[1].moveId)) return null;
  const actions = cmd.actions.map((a) => {
    if (a.kind !== 'move') return a;
    const m = ctx.data.moves.get(a.moveId);
    const ally = pair[0] === a ? pair[1] : pair[0];
    return m?.category === 'status' && m.target === 'self'
      ? { ...a, target: { side: ctx.me, slot: ally.slot } }
      : a;
  });
  return { ...cmd, actions, call: { callId } };
}

/**
 * Coordinate's worth for a command (T25; GDD v0.59). A cooperative combo (the allies' moves
 * make a recipe in either order, a support move first included) adds ×(`COOP_COMBO_POWER_MUL`
 * − 1) of the attack component's expected hit (the smaller one when both attack). Otherwise,
 * when both allies hit the same foe, the second hit gets ×`fallbackMul`. In per cent of the
 * foe's HP, times aggression; the forecast cannot see it.
 */
function coordinateWorth(ctx: Ctx, own: TurnCommand, e: EffectSpec): number {
  const pair = allyMoves(own);
  if (!pair) return 0;
  const hitPct = (a: MoveAction): number | null => {
    const m = ctx.data.moves.get(a.moveId);
    if (!m || m.category === 'status') return null;
    const target = a.target && a.target.side === ctx.foe ? a.target : firstFoe(ctx.view, ctx.foe);
    const foe = target ? fighterAt(ctx.view, target, ctx.beliefs.priors) : null;
    if (!target || !foe || foe.maxHp <= 0) return null;
    return (
      (expectedDamage(
        ctx.view,
        { side: ctx.me, slot: a.slot },
        a.moveId,
        target,
        ctx.data,
        ctx.beliefs.priors,
      ) *
        100) /
      foe.maxHp
    );
  };
  const hits = pair.map(hitPct).filter((h): h is number => h !== null);
  if (hits.length === 0) return 0;
  if (isCoopRecipe(ctx, pair[0].moveId, pair[1].moveId))
    return Math.min(...hits) * (COOP_COMBO_POWER_MUL - 1) * ctx.profile.aggression;
  const [x, y] = pair;
  if (hits.length !== 2 || x.target?.side !== ctx.foe || x.target?.slot !== y.target?.slot) return 0;
  const mul = (e as { fallbackMul?: number }).fallbackMul ?? 1;
  return Math.min(...hits) * (mul - 1) * ctx.profile.aggression;
}

/**
 * Every command Call the side could add to `cmd` now (no Withdraw), each on one target: an
 * own-side Call on the acting Kindrel that needs it most, a foe-side Call on the healthiest foe.
 */
export function callVariants(ctx: Ctx, cmd: TurnCommand): TurnCommand[] {
  if (cmd.call) return [];
  const out: TurnCommand[] = [];
  const ownTargets = ['self', 'selfOrAlly', 'ally', 'ownSide'];
  const acting: SlotIndex[] = [];
  ctx.view.own.active.forEach((o, s) => {
    if (o && o.kindrel.hp > 0 && !cmd.actions.some((a) => a.kind === 'switch' && a.slot === s))
      acting.push(s as SlotIndex);
  });
  let foeSlot: SlotIndex | null = null;
  ctx.view.foe.active.forEach((f, s) => {
    if (f && f.hpPct > 0 && (foeSlot === null || f.hpPct > (ctx.view.foe.active[foeSlot]?.hpPct ?? 0)))
      foeSlot = s as SlotIndex;
  });
  for (const id of ctx.view.own.callIds) {
    const def = ctx.data.calls.get(id);
    if (
      def?.timing !== 'command' ||
      callCost(ctx, def) > ctx.view.own.cp ||
      !def.formats.includes(ctx.view.format)
    )
      continue;
    if (def.effects.some((e) => e.kind === WITHDRAW_KIND)) continue;
    if (def.effects.some((e) => e.kind === 'coordinate')) {
      const coop = coopCommand(ctx, cmd, id);
      if (coop) out.push(coop);
      else out.push({ ...cmd, call: { callId: id } });
      continue;
    }
    if (ownTargets.includes(def.target)) {
      if (acting.length === 0) continue;
      const need = (s: SlotIndex): number => {
        const o = ctx.view.own.active[s] as OwnKindrelView;
        let n = 0;
        for (const e of def.effects) {
          if (e.kind === 'cure') n += o.status ? 100 : 0;
          else if (e.kind === 'restoreStamina') n += 100 - o.kindrel.stamina;
          else if (e.kind === 'damageTakenMul') n += 100 - o.hpPct;
          else if (e.kind === 'skipAccuracy') {
            const a = cmd.actions.find((x) => x.kind === 'move' && x.slot === s);
            const m = a?.kind === 'move' ? ctx.data.moves.get(a.moveId) : undefined;
            n += m?.accuracy !== null && m?.accuracy !== undefined ? 100 - m.accuracy : 0;
          }
        }
        return n;
      };
      const best = acting.reduce((a, b) => (need(b) > need(a) ? b : a));
      out.push({ ...cmd, call: { callId: id, target: { side: ctx.me, slot: best } } });
    } else if (foeSlot !== null)
      out.push({ ...cmd, call: { callId: id, target: { side: ctx.foe, slot: foeSlot } } });
  }
  return out;
}

/** The payoff of one pair of commands for the deciding side. */
export function payoff(ctx: Ctx, own: TurnCommand, foe: TurnCommand): PairResult {
  const { data } = ctx;
  const pre = preMoves(ctx, own);
  let v = pre.v;
  const bonus = pre.bonus;
  const foeSwitches: BattleAction[] = foe.actions.filter((a) => a.kind === 'switch');
  if (foe.call?.withdraw) foeSwitches.push(foe.call.withdraw);
  for (const a of foeSwitches)
    if (a.kind === 'switch') {
      const inc = foeIncoming(v, a);
      if (inc) v = withFoeActive(v, a.slot, inc);
    }
  // A foe heal item (as the opponent model predicts it) acts before moves.
  let foeHealed = 0;
  for (const a of foe.actions) {
    if (a.kind !== 'item' || typeof a.target !== 'object') continue;
    const heal = ctx.memory.items?.defs.get(a.itemId as ItemId)?.effects.find((e) => e.kind === 'heal');
    const slot = a.target.slot;
    const f = v.foe.active[slot];
    if (!heal || !f) continue;
    const active = v.foe.active.slice();
    const hpPct = Math.min(100, f.hpPct + Math.floor(((heal.num as number) * 100) / (heal.den as number)));
    foeHealed += hpPct - f.hpPct;
    active[slot] = { ...f, hpPct };
    v = { ...v, foe: { ...v.foe, active } };
  }
  const foeBrace =
    foe.call?.target &&
    foe.call.target.side === ctx.foe &&
    data.calls.get(foe.call.callId)?.effects.some((e) => e.kind === 'damageTakenMul')
      ? foe.call.target.slot
      : -1;

  // Combos have no windup to break (owner answer M1b): they resolve like moves.
  const ownAttacks = own.actions.filter((a) => a.kind === 'move' || a.kind === 'combo');
  const foeAttacks = foe.actions.filter((a) => a.kind === 'move' || a.kind === 'combo');
  const cmds: [TurnCommand, TurnCommand] =
    ctx.me === 0
      ? [{ actions: ownAttacks }, { actions: foeAttacks }]
      : [{ actions: foeAttacks }, { actions: ownAttacks }];
  const out = ctx.forecast(v, cmds);

  const p = ctx.profile;
  const defend = 1 / Math.sqrt(Math.max(0.25, p.risk));
  // A guarding side takes nothing this turn (guard moves go first at priority +3).
  const ownGuard = new Set<number>();
  const foeGuard = new Set<number>();
  for (const a of own.actions)
    if (a.kind === 'move' && moveIsGuard(data.moves.get(a.moveId))) ownGuard.add(a.slot);
  for (const a of foe.actions)
    if (a.kind === 'move' && moveIsGuard(data.moves.get(a.moveId))) foeGuard.add(a.slot);

  let value = bonus - foeHealed;
  const foeLoss = out.hpLossPct[ctx.foe];
  const foeFaint = out.faintChance[ctx.foe];
  for (let s = 0; s < foeLoss.length; s++) {
    if (foeGuard.has(s)) continue;
    const mul = s === foeBrace ? 0.7 : 1;
    value += p.aggression * mul * ((foeLoss[s] ?? 0) + PAYOFF.KO_VALUE * (foeFaint[s] ?? 0) * mul);
  }
  const ownLoss = out.hpLossPct[ctx.me];
  const ownFaint = out.faintChance[ctx.me];
  for (let s = 0; s < ownLoss.length; s++) {
    if (ownGuard.has(s)) continue;
    const mul = pre.brace.has(s as SlotIndex) ? 0.7 : 1;
    value -= defend * mul * ((ownLoss[s] ?? 0) + PAYOFF.KO_VALUE * (ownFaint[s] ?? 0) * mul);
  }

  // Effects, combos, Strain and stamina per own active.
  const stamina: number[] = [];
  for (let s = 0; s < v.own.active.length; s++) {
    const o = v.own.active[s];
    if (!o || o.kindrel.hp <= 0) {
      stamina.push(0);
      continue;
    }
    const a = own.actions.find((x) => 'slot' in x && x.slot === s);
    const userRef = { side: ctx.me, slot: s as SlotIndex };
    const user = fighterAt(v, userRef, ctx.beliefs.priors) as Fighter;
    const pAct = 1 - 0.7 * (ownFaint[s] ?? 0);
    let st = o.kindrel.stamina;
    const was = [...ctx.view.own.active, ...ctx.view.own.bench].find((x) => x?.uid === o.uid);
    const before = staminaValue(was ? was.kindrel.stamina : st);
    const switchedIn = ctx.view.own.active[s]?.uid !== o.uid;
    if (!a || a.kind === 'switch') {
      // A plain switch: the incoming gets no regeneration this turn.
    } else if (a.kind === 'move') {
      const m = data.moves.get(a.moveId);
      const cost = o.moveCosts.find((c) => c.moveId === a.moveId)?.cost ?? 0;
      st = st - cost + REGEN_ACTIVE;
      if (m) {
        const tRef = a.target && a.target.side === ctx.foe ? a.target : firstFoe(v, ctx.foe);
        const target = tRef ? fighterAt(v, tRef, ctx.beliefs.priors) : null;
        const hits = m.category === 'status' ? 1 : (m.accuracy ?? 100) / 100;
        const eff = effectValue(ctx, v, user, target && target.hp > 0 ? target : null, m);
        value += pAct * hits * eff * (m.category === 'status' ? 1 : 0.6);
        if (own.call && ctx.data.calls.get(own.call.callId)?.effects.some((e) => e.kind === 'skipAccuracy'))
          value += Math.min(
            20,
            (p.aggression * ((foeLoss[0] ?? 0) * (100 - (m.accuracy ?? 100)))) /
              Math.max(50, m.accuracy ?? 100),
          );
      }
    } else if (a.kind === 'combo') {
      const c = o.kindrel.combos.find((x) => x.comboId === (a.comboId as ComboId));
      const cost = c ? (comboCost(ctx.registry, { k: o.kindrel, side: ctx.me }, c, data) ?? 0) : 0;
      st = st - cost + REGEN_ACTIVE;
      value += (p.combo - 1) * 8;
    } else if (a.kind === 'rest') {
      st += REGEN_REST;
      value += (p.stall - 1) * 3;
    } else if (a.kind === 'strain') {
      st += REGEN_ACTIVE;
      value += p.aggression * 6 - defend * (100 / STRAIN_RECOIL_DIVISOR);
    } else st += REGEN_ACTIVE;
    if (switchedIn && a && a.kind !== 'switch' && !own.call?.withdraw) st -= REGEN_ACTIVE;
    st = Math.max(0, Math.min(o.kindrel.staminaMax, st));
    stamina.push(st);
    value += p.stall * (staminaValue(st) - before);
  }
  if (ctx.plan)
    value += planBonus(ctx, v, own, out, { cpValue: PAYOFF.CP_VALUE, renewWorth: renewWorthIn(ctx, v) });
  return { value, view: v, outcome: out, stamina };
}

/**
 * A plan's renewal of its weather or terrain (track LEADERS-CORE) is worth what setting it would
 * be worth if it were down: `lastingWorth` from the view with a clear field, by the setup weight.
 */
function renewWorthIn(ctx: Ctx, v: SideView): (slot: SlotIndex, moveId: MoveDef['id']) => number {
  return (slot, moveId) => {
    const m = ctx.data.moves.get(moveId);
    const tRef = firstFoe(v, ctx.foe);
    if (!m || !tRef) return 0;
    const down: SideView = { ...v, field: { ...v.field, weather: 'clear', terrain: null } };
    const user = fighterAt(down, { side: ctx.me, slot }, ctx.beliefs.priors);
    const target = fighterAt(down, tRef, ctx.beliefs.priors);
    if (!user || !target) return 0;
    const after = lastingView(ctx, down, user, m);
    return after ? lastingWorth(ctx, down, after, user, target) * ctx.profile.setup : 0;
  };
}

function firstFoe(v: SideView, foe: SideId): SlotRef | null {
  const i = v.foe.active.findIndex((f) => f !== null && f.hpPct > 0);
  return i < 0 ? null : { side: foe, slot: i as SlotIndex };
}

/** A whole command from per-slot options (at most one Call; the first wins). */
export function commandOf(options: readonly Option[]): TurnCommand {
  const cmd: TurnCommand = { actions: options.map((o) => o.action) };
  const call = options.find((o) => o.call)?.call;
  if (call) cmd.call = call;
  return cmd;
}

/** True when the options can share one command (one combo, distinct switches, one Call). */
export function compatible(options: readonly Option[]): boolean {
  let combos = 0;
  let calls = 0;
  const into = new Set<number>();
  for (const o of options) {
    if (o.action.kind === 'combo') combos++;
    if (o.call) calls++;
    const r =
      o.action.kind === 'switch'
        ? o.action.rosterIndex
        : o.call?.withdraw?.kind === 'switch'
          ? o.call.withdraw.rosterIndex
          : -1;
    if (r >= 0) {
      if (into.has(r)) return false;
      into.add(r);
    }
    if (o.action.kind === 'item' && options.filter((x) => x.action.kind === 'item').length > 1) return false;
  }
  return combos <= 1 && calls <= 1;
}

// ---- prediction --------------------------------------------------------------------------

/** Temperature of the foe prediction (HP per cent): lower trusts the foe's best move more. */
export const PREDICTION_TEMPERATURE = 12;
/** Probability mass given to predicted foe switches (split among them). */
export const PREDICTED_SWITCH_MASS = 0.08;

export interface FoeCommand {
  cmd: TurnCommand;
  /** Prior probability. */
  p: number;
}

/**
 * Predicted foe commands with prior probabilities: each foe slot's options scored by the
 * damage they would do to the current actives (the foe's greedy view), soft-maxed; doubles
 * keep the top `perSlot` options per slot and take the joint product.
 */
export function predictFoe(ctx: Ctx, o: { switches: boolean; perSlot: number }): FoeCommand[] {
  const slots: { a: BattleAction; s: number }[][] = [];
  const idle: TurnCommand = { actions: [] };
  ctx.view.foe.active.forEach((f, i) => {
    if (!f || f.hpPct <= 0) return;
    const scored = foeOptions(ctx, i as SlotIndex, o.switches).map((a) => {
      if (a.kind !== 'move') return { a, s: a.kind === 'rest' ? -5 : -1000 };
      const r = payoff(ctx, idle, { actions: [a] });
      const out = r.outcome;
      let s = 0;
      for (let k = 0; k < out.hpLossPct[ctx.me].length; k++)
        s += (out.hpLossPct[ctx.me][k] ?? 0) + PAYOFF.KO_VALUE * (out.faintChance[ctx.me][k] ?? 0);
      return { a, s };
    });
    scored.sort((x, y) => y.s - x.s);
    slots.push(
      scored
        .slice(0, Math.max(1, o.perSlot))
        .concat(scored.filter((x) => x.a.kind === 'switch').slice(0, o.switches ? 2 : 0)),
    );
  });
  if (slots.length === 0) return [{ cmd: idle, p: 1 }];
  // Per-slot probabilities.
  const probs = slots.map((list) => {
    const moves = list.filter((x) => x.a.kind !== 'switch');
    const sw = list.filter((x) => x.a.kind === 'switch');
    const top = Math.max(...moves.map((x) => x.s));
    const w = moves.map((x) => Math.exp((x.s - top) / PREDICTION_TEMPERATURE));
    const tot = w.reduce((a, b) => a + b, 0);
    const swMass = sw.length > 0 ? PREDICTED_SWITCH_MASS : 0;
    return [
      ...moves.map((x, i) => ({ a: x.a, p: ((w[i] as number) / tot) * (1 - swMass) })),
      ...sw.map((x) => ({ a: x.a, p: swMass / sw.length })),
    ];
  });
  let joint: FoeCommand[] = [{ cmd: { actions: [] }, p: 1 }];
  for (const list of probs) {
    const next: FoeCommand[] = [];
    for (const j of joint)
      for (const x of list) next.push({ cmd: { actions: [...j.cmd.actions, x.a] }, p: j.p * x.p });
    joint = next;
  }
  return joint.sort((a, b) => b.p - a.p);
}

// ---- matrix solving ------------------------------------------------------------------------

/** Maximin with a prediction bias: λ·E_prior[row] + (1 − λ)·min(row). */
export function biasedMaximin(row: readonly number[], prior: readonly number[], lambda: number): number {
  let e = 0;
  let min = Number.POSITIVE_INFINITY;
  for (let i = 0; i < row.length; i++) {
    const x = row[i] as number;
    e += x * (prior[i] as number);
    if (x < min) min = x;
  }
  return lambda * e + (1 - lambda) * (row.length ? min : 0);
}

/**
 * Regret matching for the row player of a zero-sum matrix (rows maximise), with the column
 * player also regret matching but anchored to its prior by `anchor`. Returns the row
 * player's average strategy over `iterations`.
 */
export function regretMatching(
  m: readonly (readonly number[])[],
  prior: readonly number[],
  iterations: number,
  anchor: number,
): number[] {
  const R = m.length;
  const C = prior.length;
  const rowReg = new Array<number>(R).fill(0);
  const colReg = new Array<number>(C).fill(0);
  const avg = new Array<number>(R).fill(0);
  const norm = (reg: number[]): number[] => {
    const pos = reg.map((x) => Math.max(0, x));
    const t = pos.reduce((a, b) => a + b, 0);
    return t > 0 ? pos.map((x) => x / t) : reg.map(() => 1 / reg.length);
  };
  for (let it = 0; it < iterations; it++) {
    const sr = norm(rowReg);
    const rm = norm(colReg);
    const sc = rm.map((x, j) => (1 - anchor) * x + anchor * (prior[j] as number));
    const rowVals = m.map((row) => row.reduce((acc, x, j) => acc + x * (sc[j] as number), 0));
    const colVals = prior.map((_, j) =>
      m.reduce((acc, row, i) => acc + (row[j] as number) * (sr[i] as number), 0),
    );
    const ev = rowVals.reduce((acc, x, i) => acc + x * (sr[i] as number), 0);
    for (let i = 0; i < R; i++) rowReg[i] = (rowReg[i] as number) + (rowVals[i] as number) - ev;
    // The column player minimises.
    for (let j = 0; j < C; j++) colReg[j] = (colReg[j] as number) + ev - (colVals[j] as number);
    for (let i = 0; i < R; i++) avg[i] = (avg[i] as number) + (sr[i] as number);
  }
  return avg.map((x) => x / iterations);
}
