/**
 * `determinize` (combat draft §3.13; REVIEW.md C13): a legal full battle state built from one
 * side's view, for lookahead. What the view shows is copied; what it hides is sampled from the
 * agent's own stream and its priors: foe stats (priors), hidden foe moves (priors' move pool),
 * unseen bench members (copies of seen foes), sleep counters and timed field overrides.
 *
 * The result is a `BattleState` (the engine's internal shape) and a matching `BattleSetup`, so
 * a search can check it with `stateProblems` and start a fresh battle from the setup.
 */
import type {
  BattleData,
  BattleKindrel,
  BattleRules,
  BattleSetup,
  PublicKindrelView,
  SideId,
  SideSetup,
  SideView,
  StageStat,
} from '../../../contracts/battle';
import type { KindrelUid, MoveId } from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import { isMajorStatusId, VOLATILE_STATUS_IDS, type VolatileStatusId } from '../../../contracts/statuses';
import { LOADOUT_SLOTS } from '../../progression/library/loadout';
import { STAGE_LIMIT, STAMINA_POOL } from '../core/constants';
import { type BattleState, type KindrelState, type SideState, STAGE_STATS, zeroStages } from '../core/state';
import { SWITCH_RULES } from '../core/switching';
import { SLEEP_TURNS } from '../effects/statuses';
import { presetIdFor, rulesFor } from '../features/presets';
import { SIDE_CONDITIONS, type SideConditionId } from '../field/sideConditions';
import type { FieldState } from '../field/state';
import { WEATHER_FROM_FIELD } from '../field/weather';
import { priorStats, type ViewPriors } from './estimate';

export interface Determinized {
  state: BattleState;
  setup: BattleSetup;
}

function fromPct(pct: number, max: number): number {
  if (pct <= 0) return 0;
  return Math.max(1, Math.min(max, Math.round((pct * max) / 100)));
}

function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

function stagesOf(v: PublicKindrelView): Record<StageStat, number> {
  const s = zeroStages();
  for (const k of STAGE_STATS) s[k] = Math.max(-STAGE_LIMIT, Math.min(STAGE_LIMIT, v.stages[k] ?? 0));
  return s;
}

function state(
  side: SideId,
  rosterIndex: number,
  k: BattleKindrel,
  v: PublicKindrelView | null,
  rng: Rng,
): KindrelState {
  const volatiles: KindrelState['volatiles'] = {};
  // Guarding an ally is the core's flag, not a timed volatile.
  for (const id of v?.volatiles ?? [])
    if (id !== 'guardingAlly') volatiles[id] = { turnsLeft: null, since: -1, by: null };
  return {
    side,
    rosterIndex,
    k,
    stages: v ? stagesOf(v) : zeroStages(),
    exhausted: v ? !!v.exhausted : !!k.exhausted || k.stamina === 0,
    ...(v?.abilityTiming?.entry !== undefined && { abilityEntry: v.abilityTiming.entry }),
    ...(v?.abilityTiming?.lastHit !== undefined && { lastHitTurn: v.abilityTiming.lastHit }),
    ...(v?.abilityTiming?.regrow !== undefined && { shootTurn: v.abilityTiming.regrow }),
    guardChain: 0,
    healUses: 0,
    revealedMoves: v ? [...v.revealedMoves] : [],
    revealed: v !== null,
    switchedInTurn: -1,
    restedTurn: -1,
    activeTurn: -1,
    actedTurn: -1,
    actedTurns: 0,
    turnsActive: v?.abilityTiming?.activeTurns ?? 0,
    kos: 0,
    koUids: [],
    moveUses: [],
    pairs: new Map(),
    volatiles,
    sleepTurns: k.status === 'sleep' ? rng.int(SLEEP_TURNS[0], SLEEP_TURNS[1]) : 0,
    sleepByFoe: false,
    statusTurn: -1,
    venomTurns: 0,
    guardingAlly: v?.volatiles.includes('guardingAlly') ?? false,
  };
}

/** A foe as the viewer can reconstruct it: shown values, prior stats, sampled hidden moves. */
function foeKindrel(
  v: PublicKindrelView,
  rng: Rng,
  data: BattleData,
  priors: ViewPriors | undefined,
  uid?: KindrelUid,
): BattleKindrel {
  const stats = { ...priorStats(priors, v.formId, v.level, v.types) };
  const known = v.revealedMoves.filter((m) => data.moves.has(m));
  const pool = (priors?.moves?.(v.formId, v.level) ?? []).filter(
    (m) => data.moves.has(m) && !known.includes(m),
  );
  const moves: MoveId[] = [...known, ...shuffled(pool, rng)].slice(
    0,
    Math.max(known.length, LOADOUT_SLOTS.moves),
  );
  return {
    uid: uid ?? v.uid,
    formId: v.formId,
    ...(v.ability && { ability: v.ability }),
    ...(v.abilityUsed && { abilityUsed: true }),
    ...(v.exhausted && { exhausted: true }),
    level: v.level,
    types: [...v.types],
    stats,
    hp: fromPct(v.hpPct, stats.hp),
    status: v.status,
    stamina: fromPct(v.staminaPct, STAMINA_POOL),
    staminaMax: STAMINA_POOL,
    moves: moves.map((moveId) => ({ moveId })),
    combos: [],
    talents: [],
    expertise: {},
  };
}

/** Builds a legal full state from a view. Draws only from `rng` (the agent's stream). */
export function determinize(
  view: SideView,
  rng: Rng,
  data: BattleData,
  priors?: ViewPriors,
  rules?: BattleRules,
): Determinized {
  const me = view.side;
  const foe: SideId = me === 0 ? 1 : 0;
  const sides: SideState[] = [];
  const setups: SideSetup[] = [];

  // Own side: exact.
  const own = [...view.own.active.filter((v) => v !== null), ...view.own.bench].sort(
    (a, b) => (a?.rosterIndex ?? 0) - (b?.rosterIndex ?? 0),
  );
  const lim = view.own.switchLimit;
  const ownRoster = own.map((v) => {
    const k = structuredClone(v?.kindrel) as BattleKindrel;
    if (v?.exhausted) k.exhausted = true;
    else delete k.exhausted;
    return state(me, v?.rosterIndex ?? 0, k, v, rng);
  });
  sides[me] = {
    side: me,
    roster: ownRoster,
    active: view.own.active.map((v) => (v ? v.rosterIndex : null)),
    // The voluntary switch limits as the view shows them (v0.64).
    switches: lim ? lim.max - lim.left : 0,
    cp: view.own.cp,
  };
  view.own.active.forEach((v, slot) => {
    const left = lim?.settling[slot] ?? 0;
    const ks = v ? ownRoster.find((r) => r.rosterIndex === v.rosterIndex) : undefined;
    if (ks && left > 0) ks.enteredTurn = view.field.turn - 1 - (SWITCH_RULES.SETTLE_TURNS - left);
  });
  setups[me] = {
    roster: ownRoster.map((ks) => structuredClone(ks.k)),
    controllers: ['self'],
    callIds: [...view.own.callIds],
    ...(view.own.trainerClass ? { trainerClass: structuredClone(view.own.trainerClass) } : {}),
    ...(view.own.secondaryClass ? { secondaryClass: structuredClone(view.own.secondaryClass) } : {}),
    ...(view.own.itemsLeft ? { items: { ...view.own.itemsLeft } } : {}),
    ...(view.own.actionsPerTurn !== undefined ? { actionsPerTurn: view.own.actionsPerTurn } : {}),
  };
  const classFx = [...(view.own.trainerClass?.passive ?? []), ...(view.own.secondaryClass?.passive ?? [])];
  if (classFx.length > 0) for (const ks of ownRoster) ks.classFx = classFx;

  // Foe side: actives first, then the revealed bench, then sampled unseen members.
  const seen: PublicKindrelView[] = [];
  const active: (number | null)[] = view.foe.active.map((v) => {
    if (!v) return null;
    seen.push(v);
    return seen.length - 1;
  });
  for (const v of view.foe.revealedBench) seen.push(v);
  const foeRoster = seen.map((v, i) => state(foe, i, foeKindrel(v, rng, data, priors), v, rng));
  const unseen = Math.max(0, view.foe.rosterSize - seen.length);
  for (let i = 0; i < unseen && seen.length > 0; i++) {
    const model = rng.pick(seen);
    const k = foeKindrel(
      {
        ...model,
        hpPct: 100,
        staminaPct: 100,
        status: null,
        revealedMoves: [],
        abilityUsed: false,
        exhausted: false,
        abilityTiming: undefined,
      },
      rng,
      data,
      priors,
      `unseen-${i}` as KindrelUid,
    );
    if (k.moves.length === 0) k.moves = foeKindrel(model, rng, data, priors).moves;
    foeRoster.push(state(foe, foeRoster.length, k, null, rng));
  }
  // The foe's switch limits as the view counts them (PERFBAL): a sampled world where a settling or
  // capped foe still switches would mislead the search.
  const foeLim = view.foe.switchLimit;
  sides[foe] = {
    side: foe,
    roster: foeRoster,
    active,
    switches: foeLim ? foeLim.max - foeLim.left : 0,
    cp: view.foe.cp,
  };
  view.foe.active.forEach((v, slot) => {
    const left = foeLim?.settling[slot] ?? 0;
    const idx = active[slot];
    const ks = v && idx !== null && idx !== undefined ? foeRoster[idx] : undefined;
    if (ks && left > 0) ks.enteredTurn = view.field.turn - 1 - (SWITCH_RULES.SETTLE_TURNS - left);
  });
  setups[foe] = {
    roster: foeRoster.map((ks) => structuredClone(ks.k)),
    controllers: ['foe'],
    callIds: [],
    ...(view.foe.actionsPerTurn !== undefined ? { actionsPerTurn: view.foe.actionsPerTurn } : {}),
  };

  const field: FieldState = {
    ambientWeather: WEATHER_FROM_FIELD[view.field.weather],
    weatherOverride: null,
    ambientTerrain: view.field.terrain,
    terrainOverride: null,
    sides: [{}, {}],
  };
  const turns = view.field.sideConditionTurns;
  const layers = view.field.hazardLayers;
  for (const s of [0, 1] as const)
    if (turns && layers) {
      for (const [id, n] of Object.entries(turns[s]))
        if (SIDE_CONDITIONS[id as SideConditionId])
          field.sides[s][id as SideConditionId] = { turnsLeft: n, layers: 1 };
      for (const [id, n] of Object.entries(layers[s]))
        if (SIDE_CONDITIONS[id as SideConditionId])
          field.sides[s][id as SideConditionId] = { turnsLeft: null, layers: n };
    } else
      for (const [id, n] of Object.entries(view.field.sideConditions[s])) {
        const def = SIDE_CONDITIONS[id as SideConditionId];
        if (!def) continue;
        field.sides[s][id as SideConditionId] =
          def.turns === null ? { turnsLeft: null, layers: n } : { turnsLeft: n, layers: 1 };
      }

  const st: BattleState = {
    turn: view.field.turn,
    sides: sides as [SideState, SideState],
    field,
    end: null,
    ...(lim ? { switchLimits: true } : {}),
  };
  const setup: BattleSetup = {
    kind: view.kind,
    format: view.format,
    seed: rng.int(0, 0x7fffffff),
    sides: setups as [SideSetup, SideSetup],
    environment: {
      weather: view.field.weather,
      ...(view.field.terrain ? { terrain: view.field.terrain } : {}),
    },
    rules: rules ?? (view.rules ? structuredClone(view.rules) : rulesFor(presetIdFor(view.kind))),
  };
  return { state: st, setup };
}

/** Problems that make a state illegal; empty when it is a legal battle state. */
export function stateProblems(s: BattleState, data: BattleData): string[] {
  const out: string[] = [];
  const uids = new Set<string>();
  if (!Number.isInteger(s.turn) || s.turn < 0) out.push('turn must be a whole number');
  for (const side of s.sides) {
    if (side.roster.length === 0) out.push(`side ${side.side}: empty roster`);
    const act = side.active.filter((i): i is number => i !== null);
    if (new Set(act).size !== act.length) out.push(`side ${side.side}: a Kindrel is active twice`);
    for (const i of act) {
      const ks = side.roster[i];
      if (!ks) out.push(`side ${side.side}: active index ${i} is not in the roster`);
      else if (ks.k.hp <= 0) out.push(`side ${side.side}: fainted Kindrel ${ks.k.uid} is active`);
    }
    side.roster.forEach((ks, i) => {
      const k = ks.k;
      const at = `side ${side.side} ${k.uid}`;
      if (ks.rosterIndex !== i || ks.side !== side.side) out.push(`${at}: wrong index or side`);
      if (uids.has(k.uid)) out.push(`${at}: duplicate uid`);
      uids.add(k.uid);
      if (!Number.isInteger(k.hp) || k.hp < 0 || k.hp > k.stats.hp) out.push(`${at}: hp out of range`);
      if (!Number.isInteger(k.stamina) || k.stamina < 0 || k.stamina > k.staminaMax)
        out.push(`${at}: stamina out of range`);
      if (k.status !== null && !isMajorStatusId(k.status)) out.push(`${at}: unknown status`);
      if (k.status === 'sleep' && k.hp > 0 && ks.sleepTurns < 1)
        out.push(`${at}: asleep with no sleep turns`);
      for (const m of k.moves) if (!data.moves.has(m.moveId)) out.push(`${at}: unknown move ${m.moveId}`);
      for (const m of ks.revealedMoves)
        if (!data.moves.has(m)) out.push(`${at}: revealed move ${m} not in the catalog`);
      for (const st of STAGE_STATS)
        if (Math.abs(ks.stages[st]) > STAGE_LIMIT) out.push(`${at}: stage ${st} out of range`);
      for (const v of Object.keys(ks.volatiles))
        if (!(VOLATILE_STATUS_IDS as readonly string[]).includes(v as VolatileStatusId))
          out.push(`${at}: unknown volatile ${v}`);
    });
  }
  return out;
}
