/**
 * What an agent may see (C13): its own side in full, the foe only as a human could. Built
 * for both sides before either command is collected, so collection order leaks nothing.
 *
 * A minimal builder for the core; the full view (scouting knowledge, determinize, previews)
 * belongs to the view track. Sleep turns stay hidden: views show only the status.
 */
import type {
  BattleAction,
  BattleClass,
  BattleData,
  BattleRules,
  OwnKindrelView,
  PublicKindrelView,
  ScoutKnowledge,
  SideId,
  SideView,
  StageStat,
} from '../../../contracts/battle';
import type { CallId, ComboId, ItemId, KindrelUid, MoveId, TypeId } from '../../../contracts/ids';
import type { VolatileStatusId } from '../../../contracts/statuses';
import { DEFAULT_EFFECTS } from '../effects/kinds';
import type { EffectRegistry } from '../effects/registry';
import { staminaCostOf } from '../effects/talents';
import { comboCost } from '../features/combos';
import {
  conditionsView,
  currentTerrain,
  currentWeather,
  hazardLayersView,
  timedConditionsView,
} from '../field/state';
import { WEATHER_TO_FIELD } from '../field/weather';
import { expertiseAgainst } from './damage';
import { type BattleState, foeOf, isAble, type KindrelState, maxHp, STAGE_STATS } from './state';
import { SWITCH_RULES, settleLeft, switchesLeft } from './switching';

/** An integer per cent, 0 only when the value is 0. */
function pct(value: number, max: number): number {
  if (value <= 0 || max <= 0) return 0;
  return Math.max(1, Math.min(100, Math.floor((value * 100) / max)));
}

function nonZeroStages(ks: KindrelState): Partial<Record<StageStat, number>> {
  const out: Partial<Record<StageStat, number>> = {};
  for (const s of STAGE_STATS) if (ks.stages[s] !== 0) out[s] = ks.stages[s];
  return out;
}

/** What a view builder may add beyond the state (Calls, Analyse, scouting; track T13). */
export interface ViewExtras {
  callIds?: readonly CallId[];
  /** What Analyse revealed of this Kindrel to the other side. */
  revealed?: (uid: KindrelUid) => { moves: boolean; talents: boolean };
  knowledge?: ScoutKnowledge;
  /** Prices moves with talents (defaults to the built-in registry). */
  registry?: EffectRegistry;
  // Track T13b:
  callCosts?: { callId: CallId; cp: number }[];
  itemsLeft?: Partial<Record<ItemId, number>>;
  /** Item uses left under the policy; null when unlimited. */
  itemUsesLeft?: number | null;
  /** Actions per turn of each side's single active Kindrel. */
  actionsPerTurn?: readonly [number, number];
  rules?: BattleRules;
  /** The combo a Kindrel may not use this turn (the repeat rule), if any. */
  comboLocked?: (ks: KindrelState) => ComboId | undefined;
  /** The action a Kindrel is charging, if any (own side only). */
  charging?: (ks: KindrelState) => BattleAction | undefined;
  /** True when the side has used up the battle's combo cap: its own view lists no combos. */
  combosCapped?: boolean;
  trainerClass?: BattleClass;
  secondaryClass?: BattleClass;
}

function volatilesOf(ks: KindrelState): VolatileStatusId[] {
  const out = Object.keys(ks.volatiles) as VolatileStatusId[];
  if (ks.guardingAlly) out.push('guardingAlly');
  return out.sort();
}

function publicView(
  ks: KindrelState,
  opposingTypes: readonly TypeId[],
  revealedAll: { moves: boolean; talents: boolean } = { moves: false, talents: false },
  locked?: (ks: KindrelState) => ComboId | undefined,
): PublicKindrelView {
  const view: PublicKindrelView = {
    uid: ks.k.uid,
    formId: ks.k.formId,
    ...(ks.k.ability && { ability: ks.k.ability }),
    ...(ks.k.abilityUsed && { abilityUsed: true }),
    ...(ks.exhausted && { exhausted: true }),
    abilityTiming: {
      ...(ks.abilityEntry !== undefined && { entry: ks.abilityEntry }),
      ...(ks.lastHitTurn !== undefined && { lastHit: ks.lastHitTurn }),
      ...(ks.shootTurn !== undefined && pct(ks.k.hp, maxHp(ks)) < 50 && { regrow: ks.shootTurn }),
      activeTurns: ks.turnsActive,
    },
    level: ks.k.level,
    types: [...ks.k.types],
    hpPct: pct(ks.k.hp, maxHp(ks)),
    staminaPct: pct(ks.k.stamina, ks.k.staminaMax),
    status: ks.k.status,
    volatiles: volatilesOf(ks),
    stages: nonZeroStages(ks),
    expertiseBonus: expertiseAgainst(ks.k.expertise, opposingTypes),
    windup: ks.volatiles.windup !== undefined,
    revealedMoves: revealedAll.moves
      ? [
          ...ks.revealedMoves,
          ...ks.k.moves.map((m) => m.moveId).filter((id) => !ks.revealedMoves.includes(id)),
        ]
      : [...ks.revealedMoves],
    revealedTalents: revealedAll.talents ? ks.k.talents.map((t) => t.id) : [],
  };
  const lock = locked?.(ks);
  if (lock !== undefined) view.comboLocked = lock;
  return view;
}

/** A cooperative side's view names each Kindrel's trainer (`SideSetup.owners`). */
function withOwner(v: OwnKindrelView, owners: readonly number[] | undefined): OwnKindrelView {
  const o = owners?.[v.rosterIndex];
  return o === undefined ? v : { ...v, owner: o };
}

function ownView(
  ks: KindrelState,
  opposingTypes: readonly TypeId[],
  data: BattleData,
  registry: EffectRegistry,
  extras: Pick<ViewExtras, 'comboLocked' | 'charging' | 'combosCapped'> = {},
): OwnKindrelView {
  const moveCosts: { moveId: MoveId; cost: number }[] = [];
  for (const em of ks.k.moves) {
    const def = data.moves.get(em.moveId);
    if (def) moveCosts.push({ moveId: em.moveId, cost: staminaCostOf(registry, ks, def, em) });
  }
  const comboCosts: { comboId: ComboId; cost: number }[] = [];
  const combos = extras.combosCapped ? [] : ks.k.combos;
  for (const c of combos) {
    const cost = comboCost(registry, ks, c, data);
    if (cost !== null) comboCosts.push({ comboId: c.comboId, cost });
  }
  const charging = extras.charging?.(ks);
  const kindrel = clonePlain(ks.k);
  if (ks.exhausted) kindrel.exhausted = true;
  else delete kindrel.exhausted;
  return {
    ...publicView(ks, opposingTypes, undefined, extras.comboLocked),
    kindrel: extras.combosCapped ? { ...kindrel, combos: [] } : kindrel,
    rosterIndex: ks.rosterIndex,
    moveCosts,
    comboCosts,
    ...(charging ? { charging: clonePlain(charging) } : {}),
  };
}

/** A deep copy of plain data (objects, arrays, primitives); much cheaper than structuredClone. */
export function clonePlain<T>(v: T): T {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(clonePlain) as T;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(v)) out[key] = clonePlain((v as Record<string, unknown>)[key]);
  return out as T;
}

/** The first able Kindrel on a side's field (the "active foe" expertise is shown against). */
function firstActive(state: BattleState, side: SideId): KindrelState | null {
  const s = state.sides[side];
  for (const i of s.active) {
    const ks = i === null ? undefined : s.roster[i];
    if (ks && isAble(ks)) return ks;
  }
  return null;
}

export function buildSideView(
  state: BattleState,
  side: SideId,
  data: BattleData,
  setup: { kind: SideView['kind']; format: SideView['format'] } & ViewExtras,
): SideView {
  const registry = setup.registry ?? DEFAULT_EFFECTS;
  const rec = setup.comboLocked;
  const ownExtras = {
    comboLocked: setup.comboLocked,
    charging: setup.charging,
    combosCapped: setup.combosCapped,
  };
  const all = (ks: KindrelState) => setup.revealed?.(ks.k.uid) ?? { moves: false, talents: false };
  const own = state.sides[side];
  const foe = state.sides[foeOf(side)];
  const foeTypes = firstActive(state, foeOf(side))?.k.types ?? [];
  const ownTypes = firstActive(state, side)?.k.types ?? [];
  return {
    side,
    kind: setup.kind,
    format: setup.format,
    own: {
      active: own.active.map((i) => {
        const ks = i === null ? undefined : own.roster[i];
        return ks ? withOwner(ownView(ks, foeTypes, data, registry, ownExtras), own.owners) : null;
      }),
      bench: own.roster
        .filter((ks) => !own.active.includes(ks.rosterIndex))
        .map((ks) => withOwner(ownView(ks, foeTypes, data, registry, ownExtras), own.owners)),
      cp: own.cp,
      callIds: [...(setup.callIds ?? [])],
      ...(setup.callCosts ? { callCosts: setup.callCosts.map((c) => ({ ...c })) } : {}),
      ...(setup.itemsLeft ? { itemsLeft: { ...setup.itemsLeft } } : {}),
      ...(setup.itemUsesLeft !== undefined ? { itemUsesLeft: setup.itemUsesLeft } : {}),
      ...(setup.actionsPerTurn ? { actionsPerTurn: setup.actionsPerTurn[side] } : {}),
      ...(state.switchLimits
        ? {
            switchLimit: {
              left: switchesLeft(state, side),
              max: SWITCH_RULES.MAX_VOLUNTARY,
              settling: own.active.map((i) => {
                const ks = i === null ? undefined : own.roster[i];
                return ks ? settleLeft(state, ks) : 0;
              }),
            },
          }
        : {}),
      ...(setup.trainerClass ? { trainerClass: clonePlain(setup.trainerClass) } : {}),
      ...(setup.secondaryClass ? { secondaryClass: clonePlain(setup.secondaryClass) } : {}),
    },
    foe: {
      active: foe.active.map((i) => {
        const ks = i === null ? undefined : foe.roster[i];
        return ks ? publicView(ks, ownTypes, all(ks), rec) : null;
      }),
      revealedBench: foe.roster
        .filter((ks) => ks.revealed && !foe.active.includes(ks.rosterIndex))
        .map((ks) => publicView(ks, ownTypes, all(ks), rec)),
      rosterSize: foe.roster.length,
      cp: foe.cp,
      ...(setup.actionsPerTurn ? { actionsPerTurn: setup.actionsPerTurn[foeOf(side)] } : {}),
      // Seen on the field: how often the foe switched, and when each foe Kindrel came out.
      ...(state.switchLimits
        ? {
            switchLimit: {
              left: switchesLeft(state, foeOf(side)),
              max: SWITCH_RULES.MAX_VOLUNTARY,
              settling: foe.active.map((i) => {
                const ks = i === null ? undefined : foe.roster[i];
                return ks ? settleLeft(state, ks) : 0;
              }),
            },
          }
        : {}),
    },
    field: {
      weather: WEATHER_TO_FIELD[currentWeather(state.field)],
      terrain: currentTerrain(state.field),
      turn: state.turn,
      sideConditions: [conditionsView(state.field, 0), conditionsView(state.field, 1)],
      sideConditionTurns: [timedConditionsView(state.field, 0), timedConditionsView(state.field, 1)],
      hazardLayers: [hazardLayersView(state.field, 0), hazardLayersView(state.field, 1)],
    },
    ...(setup.knowledge ? { knowledge: structuredClone(setup.knowledge) } : {}),
    ...(setup.rules ? { rules: clonePlain(setup.rules) } : {}),
  };
}
