/**
 * Plan-aware play (track LEADERS-CORE; owner decision 2026-12-09, "1+2"). A named trainer's
 * `TrainerPlan` names its archetype, lead, win condition, key moves, Calls, combos and switch
 * rule; this module turns it into:
 * - a profile nudge (`planProfile`): the archetype's preferences, applied once per agent;
 * - a payoff term (`planBonus`) that Smart, Expert and Master add to every (own, foe) pair: set
 *   the plan's weather, terrain, hazards and screens when they are down and never twice, set up
 *   the win condition while it is safe and stop at the plan's stages, spend the key Calls and
 *   combos, and keep the win condition out of a likely knockout;
 * - a replacement term (`planReplacementBonus`): bring the setter back when its field is down,
 *   hold the win condition back until its checks are worn down;
 * - Basic's scripted opener (`basicPlanAction`): its key field move or setup when not yet up.
 *
 * A trainer without a plan never reaches any of this, so it battles exactly as before. Nothing
 * here draws randomness, and nothing loosens the AI switch gate (v0.64): a plan can only make a
 * switch the gate already allows more or less attractive.
 *
 * Every number is a tuning number (low confidence) in the payoff's HP-per-cent units, where a
 * knockout is worth `PAYOFF.KO_VALUE` (30) beyond its HP.
 */
import type {
  BattleAction,
  ExpectedOutcome,
  OwnKindrelView,
  SideView,
  SlotIndex,
  TurnCommand,
} from '../../contracts/battle';
import type { FormDef } from '../../contracts/form';
import type { CallId, ComboId, FormId, MoveId } from '../../contracts/ids';
import type { EffectSpec, MoveDef } from '../../contracts/move';
import type { PlanArchetype, PlanSwitchRule, TrainerPlan } from '../../contracts/trainer';
import { isBattleWeather, isTerrainId, WEATHER_TO_FIELD } from '../battle/field';
import type { ProfileWeightKey, ProfileWeights } from './profiles';
import { scaleProfile } from './profiles';

/** Tuning numbers for plan play (low confidence; the skill-gap harness measures them). */
export const PLAN_VALUE = Object.freeze({
  /** Setting the plan's weather or terrain when it is not up. */
  FIELD_UP: 18,
  /** Setting it again while it is up (wasted turn). */
  FIELD_REDUNDANT: -14,
  /**
   * Renewing it on its last turn (the agent remembers when it ends; renewing resets the timer),
   * on top of the field's forecast worth as if it were down (`PlanBonusOpts.renewWorth`).
   */
  FIELD_RENEW: 18,
  /** Per foe Kindrel still to come in, for laying the plan's hazard when the foe side has none. */
  HAZARD_PER_FOE: 6,
  /** The most a hazard is worth. */
  HAZARD_MAX: 24,
  /** Laying a hazard already down. */
  HAZARD_REDUNDANT: -10,
  /** An own side condition (screen, wind) the plan relies on, when it is not up. */
  OWN_SIDE_UP: 12,
  OWN_SIDE_REDUNDANT: -12,
  /** Per stage of room to the plan's target, for the win condition's setup move while safe. */
  SETUP_PER_STAGE: 7,
  /** Setting up past the target (the sweeper should attack). */
  SETUP_DONE: -10,
  /** The win condition's own faint chance above which setup is unsafe. */
  SETUP_SAFE_FAINT: 0.3,
  /** A key status move on a foe that has no major status yet (or a key stage drop with room). */
  STATUS_FRESH: 9,
  STATUS_REDUNDANT: -8,
  /** A key stage drop (speed control) is worth its fresh value until the foe is this many stages down. */
  DEBUFF_STAGES: 2,
  /** A key healing move below `HEAL_BELOW_PCT`. */
  HEAL: 8,
  HEAL_BELOW_PCT: 60,
  /** A key move the rules above do not cover (a damaging signature move). */
  KEY_OTHER: 4,
  /** The first two turns: the lead's key move is worth this much more. */
  OPENING_MUL: 1.4,
  /** A key combo. */
  KEY_COMBO: 10,
  /** Share of a key Call's CP cost the plan pays back (it is part of the plan, not a habit). */
  KEY_CALL_REFUND: 0.75,
  /** A switch by choice under the 'stay' rule. */
  STAY_SWITCH: -40,
  /** A switch by choice under the 'pivot' rule. */
  PIVOT_SWITCH: 6,
  /** Pulling a hurt, threatened win condition out (preserveWinCondition). */
  PRESERVE_SWITCH: 16,
  /** The win condition's HP per cent below which preserving it pays. */
  PRESERVE_BELOW_PCT: 60,
  /** Extra weight on the win condition's own knockout chance (it is worth more than its HP). */
  WINCON_KO: 15,
  /** Bracing the win condition, per unit of its knockout chance this turn (protect the sweeper). */
  BRACE_WINCON: 20,
  /** Replacement: the setter when its field is down. */
  REPLACE_SETTER: 35,
  /** Replacement: the hazard layer when the foe side is clear. */
  REPLACE_HAZARD: 15,
  /** Replacement: holding the win condition back while the foe front is healthy. */
  REPLACE_HOLD_WINCON: -30,
  /** Replacement: the win condition when the foe front is worn down (clean-up). */
  REPLACE_CLEANUP: 15,
  /** Foe front HP per cent at or below which the win condition comes in to clean up. */
  CLEANUP_AT_PCT: 50,
});

/** The archetype's preferences (multipliers on the profile; low confidence). */
export const PLAN_PROFILE: Readonly<Record<PlanArchetype, Partial<Record<ProfileWeightKey, number>>>> =
  Object.freeze({
    weather: { setup: 1.25 },
    terrain: { setup: 1.25 },
    hazards: { setup: 1.2, switching: 1.1 },
    setupSweeper: { setup: 1.35, risk: 1.1 },
    stall: { stall: 1.35, status: 1.3, aggression: 0.9 },
    doublesSynergy: { combo: 1.3, callUse: 1.15 },
    speedControl: { setup: 1.2, status: 1.2 },
    pivot: { switching: 1.4 },
    callDriven: { callUse: 1.4 },
    combo: { combo: 1.5, setup: 1.1 },
  });

/** Raises of these stats make a sweeper: only the win condition sets them up. */
const OFFENSIVE_STATS: ReadonlySet<string> = new Set(['atk', 'spa', 'spe']);

/** What a key move does for the plan, worked out once per agent. */
type KeyRole =
  | { kind: 'weather'; field: SideView['field']['weather'] }
  | { kind: 'terrain'; terrain: NonNullable<SideView['field']['terrain']> }
  | { kind: 'hazard'; condition: string }
  | { kind: 'ownSide'; condition: string }
  | { kind: 'setup'; stats: string[]; offensive: boolean }
  | { kind: 'status' }
  | { kind: 'debuff'; stat: string }
  | { kind: 'heal' }
  | { kind: 'other' };

/** A plan bound to one agent's data. */
export interface ResolvedPlan {
  readonly plan: TrainerPlan;
  readonly archetype: PlanArchetype;
  readonly switchRule: PlanSwitchRule;
  readonly setupStages: number;
  readonly keyMoves: ReadonlyMap<MoveId, KeyRole>;
  readonly keyCalls: ReadonlySet<CallId>;
  readonly keyCombos: ReadonlySet<ComboId>;
  /** True when the plan names a win condition and the agent can tell who it is. */
  readonly hasWinCon: boolean;
  /** Whether a Kindrel of this form is (one of) the win condition; every form when none is named. */
  isWinCon(formId: FormId): boolean;
  isLead(formId: FormId): boolean;
}

function roleOf(m: MoveDef | undefined): KeyRole {
  if (!m) return { kind: 'other' };
  const certain = (e: EffectSpec) => ((e.chance as number | undefined) ?? 100) >= 100;
  for (const e of m.effects) {
    if (!certain(e)) continue;
    if (e.kind === 'weather' && isBattleWeather(e.weather))
      return { kind: 'weather', field: WEATHER_TO_FIELD[e.weather] };
    if (e.kind === 'terrain' && isTerrainId(e.terrain)) return { kind: 'terrain', terrain: e.terrain };
    if (e.kind === 'sideCondition')
      return e.side === 'own'
        ? { kind: 'ownSide', condition: e.condition as string }
        : { kind: 'hazard', condition: e.condition as string };
  }
  if (m.category === 'status') {
    const self = m.target === 'self';
    const ups = m.effects.filter(
      (e) => e.kind === 'stages' && (e.self === true || self) && (e.by as number) > 0 && certain(e),
    );
    if (ups.length > 0) {
      const stats = ups.map((e) => e.stat as string);
      return { kind: 'setup', stats, offensive: stats.some((x) => OFFENSIVE_STATS.has(x)) };
    }
    if (m.effects.some((e) => e.kind === 'inflict')) return { kind: 'status' };
    const down = m.effects.find((e) => e.kind === 'stages' && e.self !== true && (e.by as number) < 0);
    if (down) return { kind: 'debuff', stat: down.stat as string };
    if (m.effects.some((e) => e.kind === 'heal')) return { kind: 'heal' };
  }
  return { kind: 'other' };
}

/**
 * Binds a plan to the move catalog and, for the lead and win condition, to the form catalog
 * (without forms, the plan treats every member as the win condition and no member as the lead).
 */
export function resolvePlan(
  plan: TrainerPlan,
  moves: ReadonlyMap<MoveId, MoveDef>,
  forms?: ReadonlyMap<FormId, FormDef>,
): ResolvedPlan {
  const keyMoves = new Map<MoveId, KeyRole>();
  for (const id of plan.keyMoves ?? []) keyMoves.set(id, roleOf(moves.get(id)));
  const win = new Set<string>(plan.winCondition ?? []);
  const hasWinCon = win.size > 0 && forms !== undefined;
  const familyOf = (f: FormId) => forms?.get(f)?.familyId as string | undefined;
  return {
    plan,
    archetype: plan.archetype,
    switchRule: plan.switchRule ?? 'threatened',
    setupStages: plan.setupStages ?? 2,
    keyMoves,
    keyCalls: new Set(plan.keyCalls ?? []),
    keyCombos: new Set(plan.keyCombos ?? []),
    hasWinCon,
    isWinCon: (f) => !hasWinCon || win.has(familyOf(f) ?? ''),
    isLead: (f) => plan.lead !== undefined && familyOf(f) === plan.lead,
  };
}

/** The profile with the archetype's preferences applied. */
export function planProfile(p: ProfileWeights, plan: ResolvedPlan | TrainerPlan): ProfileWeights {
  return scaleProfile(p, PLAN_PROFILE[plan.archetype]);
}

/** Foe Kindrels not yet fainted beyond those in front (who a hazard will still hit). */
function foeStillToCome(v: SideView): number {
  const fainted = v.foe.revealedBench.filter((b) => b.hpPct <= 0).length;
  const front = v.foe.active.filter((f) => f !== null && f.hpPct > 0).length;
  return Math.max(0, v.foe.rosterSize - fainted - front);
}

function hazardUp(v: SideView, foeSide: 0 | 1, condition: string): boolean {
  return (
    v.field.sideConditions[foeSide]?.[condition] !== undefined ||
    (v.field.hazardLayers?.[foeSide]?.[condition] ?? 0) > 0
  );
}

/** Whether the plan's field (weather, terrain, hazard, own side condition) a key move sets is up. */
export function keyFieldUp(v: SideView, role: KeyRole, me: 0 | 1): boolean | null {
  const foe = (1 - me) as 0 | 1;
  switch (role.kind) {
    case 'weather':
      return v.field.weather === role.field;
    case 'terrain':
      return v.field.terrain === role.terrain;
    case 'hazard':
      return hazardUp(v, foe, role.condition);
    case 'ownSide':
      return v.field.sideConditions[me]?.[role.condition] !== undefined;
    default:
      return null;
  }
}

function stageOf(o: OwnKindrelView, stat: string): number {
  return (o.stages as Record<string, number | undefined>)[stat] ?? 0;
}

/** The plan's worth of one own move from the Kindrel in `slot` (before the opening multiplier). */
function keyMoveWorth(
  plan: ResolvedPlan,
  v: SideView,
  me: 0 | 1,
  slot: SlotIndex,
  role: KeyRole,
  ownFaint: number,
  fieldEnds?: FieldEnds,
  renew?: () => number,
): number {
  const user = v.own.active[slot];
  if (!user) return 0;
  const up = keyFieldUp(v, role, me);
  switch (role.kind) {
    case 'weather':
    case 'terrain': {
      if (!up) return PLAN_VALUE.FIELD_UP;
      const ends = fieldEnds?.[role.kind];
      return ends !== undefined && ends - v.field.turn <= 1
        ? PLAN_VALUE.FIELD_RENEW + (renew?.() ?? 0)
        : PLAN_VALUE.FIELD_REDUNDANT;
    }
    case 'hazard':
      return up
        ? PLAN_VALUE.HAZARD_REDUNDANT
        : Math.min(PLAN_VALUE.HAZARD_MAX, PLAN_VALUE.HAZARD_PER_FOE * foeStillToCome(v));
    case 'ownSide':
      return up ? PLAN_VALUE.OWN_SIDE_REDUNDANT : PLAN_VALUE.OWN_SIDE_UP;
    case 'setup': {
      if (role.offensive && plan.hasWinCon && !plan.isWinCon(user.formId)) return 0;
      const cur = Math.min(...role.stats.map((s) => stageOf(user, s)));
      if (cur >= plan.setupStages) return PLAN_VALUE.SETUP_DONE;
      if (ownFaint > PLAN_VALUE.SETUP_SAFE_FAINT || user.hpPct < 50) return 0;
      return PLAN_VALUE.SETUP_PER_STAGE * (plan.setupStages - cur);
    }
    case 'status': {
      const fresh = v.foe.active.some((f) => f !== null && f.hpPct > 0 && f.status === null);
      return fresh ? PLAN_VALUE.STATUS_FRESH : PLAN_VALUE.STATUS_REDUNDANT;
    }
    case 'debuff': {
      const room = v.foe.active.some(
        (f) =>
          f !== null &&
          f.hpPct > 0 &&
          ((f.stages as Record<string, number | undefined>)[role.stat] ?? 0) > -PLAN_VALUE.DEBUFF_STAGES,
      );
      return room ? PLAN_VALUE.STATUS_FRESH : PLAN_VALUE.STATUS_REDUNDANT;
    }
    case 'heal':
      return user.hpPct < PLAN_VALUE.HEAL_BELOW_PCT ? PLAN_VALUE.HEAL : 0;
    default:
      return PLAN_VALUE.KEY_OTHER;
  }
}

/** When the field the agent knows of ends (`AgentMemory.fieldEnds`). */
export interface FieldEnds {
  weather?: number;
  terrain?: number;
}

/** What `planBonus` needs of the decision context (`search.ts`'s `Ctx` has it). */
export interface PlanCtx {
  view: SideView;
  me: 0 | 1;
  plan?: ResolvedPlan;
  data: { calls: ReadonlyMap<CallId, { cpCost: number; effects?: readonly { kind: string }[] }> };
  memory?: { fieldEnds: FieldEnds };
}

/** Per own CP point, as the payoff values it (`PAYOFF.CP_VALUE`; passed in to avoid a cycle). */
export interface PlanBonusOpts {
  cpValue: number;
  /** The forecast worth of a key field move from `slot` as if its field were down (renewal). */
  renewWorth?: (slot: SlotIndex, moveId: MoveId) => number;
}

/**
 * The plan's term for one own command, given the forecast of the pair (`out`) and the view the
 * command is played from (after own switches). Zero without a plan.
 */
export function planBonus(
  ctx: PlanCtx,
  v: SideView,
  own: TurnCommand,
  out: ExpectedOutcome,
  o: PlanBonusOpts,
): number {
  const plan = ctx.plan;
  if (!plan) return 0;
  let value = 0;
  const ownFaint = out.faintChance[ctx.me];
  const opening = ctx.view.field.turn <= 2;
  for (const a of own.actions) {
    if (a.kind === 'move') {
      const role = plan.keyMoves.get(a.moveId);
      if (!role) continue;
      const renew = o.renewWorth ? () => o.renewWorth?.(a.slot, a.moveId) ?? 0 : undefined;
      let w = keyMoveWorth(
        plan,
        v,
        ctx.me,
        a.slot,
        role,
        ownFaint[a.slot] ?? 0,
        ctx.memory?.fieldEnds,
        renew,
      );
      const user = v.own.active[a.slot];
      if (opening && w > 0 && user && plan.isLead(user.formId)) w *= PLAN_VALUE.OPENING_MUL;
      value += w;
    } else if (a.kind === 'combo') {
      if (plan.keyCombos.has(a.comboId as ComboId)) value += PLAN_VALUE.KEY_COMBO;
    }
  }
  // Switches by choice: a plain switch, or Withdraw's.
  const switches: BattleAction[] = own.actions.filter((a) => a.kind === 'switch');
  if (own.call?.withdraw) switches.push(own.call.withdraw);
  for (const s of switches) {
    if (s.kind !== 'switch') continue;
    if (plan.switchRule === 'stay') value += PLAN_VALUE.STAY_SWITCH;
    else if (plan.switchRule === 'pivot') value += PLAN_VALUE.PIVOT_SWITCH;
    else if (plan.switchRule === 'preserveWinCondition' && plan.hasWinCon) {
      const out0 = ctx.view.own.active[s.slot];
      if (out0 && plan.isWinCon(out0.formId) && out0.hpPct < PLAN_VALUE.PRESERVE_BELOW_PCT)
        value += PLAN_VALUE.PRESERVE_SWITCH;
    }
  }
  // The win condition is worth more than its HP: fear its knockout more.
  if (plan.hasWinCon)
    v.own.active.forEach((k, s) => {
      if (k && plan.isWinCon(k.formId)) value -= PLAN_VALUE.WINCON_KO * (ownFaint[s] ?? 0);
    });
  // Brace (a damage-taken Call) on the win condition protects the sweeper.
  const target = own.call?.target;
  if (plan.hasWinCon && own.call && target && target.side === ctx.me) {
    const def = ctx.data.calls.get(own.call.callId);
    const k = v.own.active[target.slot];
    if (def?.effects?.some((e) => e.kind === 'damageTakenMul') && k && plan.isWinCon(k.formId))
      value += PLAN_VALUE.BRACE_WINCON * (ownFaint[target.slot] ?? 0);
  }
  if (own.call && plan.keyCalls.has(own.call.callId)) {
    const cost = ctx.data.calls.get(own.call.callId)?.cpCost ?? 0;
    value += PLAN_VALUE.KEY_CALL_REFUND * cost * o.cpValue;
  }
  return value;
}

function knowsAffordable(b: OwnKindrelView, id: MoveId): boolean {
  const c = b.moveCosts.find((x) => x.moveId === id);
  return c !== undefined && c.cost <= b.kindrel.stamina;
}

/** The plan's term for sending `b` in as a replacement (matchup units). Zero without a plan. */
export function planReplacementBonus(
  plan: ResolvedPlan | undefined,
  view: SideView,
  b: OwnKindrelView,
  others: readonly OwnKindrelView[],
): number {
  if (!plan) return 0;
  let s = 0;
  for (const [id, role] of plan.keyMoves) {
    if (!knowsAffordable(b, id)) continue;
    const up = keyFieldUp(view, role, view.side);
    if (up !== false) continue;
    if (role.kind === 'weather' || role.kind === 'terrain') s = Math.max(s, PLAN_VALUE.REPLACE_SETTER);
    else if (role.kind === 'hazard' && foeStillToCome(view) > 0) s = Math.max(s, PLAN_VALUE.REPLACE_HAZARD);
  }
  if (plan.hasWinCon && plan.isWinCon(b.formId)) {
    const front = view.foe.active.filter((f) => f !== null && f.hpPct > 0);
    const frontPct = front.length === 0 ? 0 : front.reduce((t, f) => t + (f?.hpPct ?? 0), 0) / front.length;
    const alternatives = others.some((x) => x.rosterIndex !== b.rosterIndex && !plan.isWinCon(x.formId));
    if (frontPct <= PLAN_VALUE.CLEANUP_AT_PCT) s += PLAN_VALUE.REPLACE_CLEANUP;
    else if (alternatives) s += PLAN_VALUE.REPLACE_HOLD_WINCON;
  }
  return s;
}

/**
 * Basic's plan (tier 1 reads only the opener): the active's first affordable key move whose
 * field is down, or the win condition's setup move while it is above 70% HP and under target.
 * Null when there is nothing to do; Basic then plays as before.
 */
export function basicPlanAction(
  plan: ResolvedPlan | undefined,
  view: SideView,
  slot: SlotIndex,
): BattleAction | null {
  if (!plan) return null;
  const me = view.own.active[slot];
  if (!me || me.charging) return null;
  for (const [id, role] of plan.keyMoves) {
    if (!knowsAffordable(me, id)) continue;
    const up = keyFieldUp(view, role, view.side);
    if (up === false) return { kind: 'move', slot, moveId: id };
    if (
      role.kind === 'setup' &&
      (!role.offensive || plan.isWinCon(me.formId)) &&
      me.hpPct > 70 &&
      Math.min(...role.stats.map((st) => stageOf(me, st))) < plan.setupStages
    )
      return { kind: 'move', slot, moveId: id };
  }
  return null;
}
