/**
 * What an agent may see (C13): its own side in full, the foe only as a human could. Built
 * for both sides before either command is collected, so collection order leaks nothing.
 *
 * A minimal builder for the core; the full view (scouting knowledge, determinize, previews)
 * belongs to the view track. Sleep turns stay hidden: views show only the status.
 */
import type {
  BattleData,
  OwnKindrelView,
  PublicKindrelView,
  SideId,
  SideView,
  StageStat,
} from '../../../contracts/battle';
import type { MoveId, TypeId } from '../../../contracts/ids';
import type { VolatileStatusId } from '../../../contracts/statuses';
import { conditionsView, currentTerrain, currentWeather } from '../field/state';
import { WEATHER_TO_FIELD } from '../field/weather';
import { expertiseAgainst } from './damage';
import { moveStaminaCost } from './stamina';
import { type BattleState, foeOf, isAble, type KindrelState, maxHp, STAGE_STATS } from './state';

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

function publicView(ks: KindrelState, opposingTypes: readonly TypeId[]): PublicKindrelView {
  return {
    uid: ks.k.uid,
    formId: ks.k.formId,
    level: ks.k.level,
    types: [...ks.k.types],
    hpPct: pct(ks.k.hp, maxHp(ks)),
    staminaPct: pct(ks.k.stamina, ks.k.staminaMax),
    status: ks.k.status,
    volatiles: (Object.keys(ks.volatiles) as VolatileStatusId[]).sort(),
    stages: nonZeroStages(ks),
    expertiseBonus: expertiseAgainst(ks.k.expertise, opposingTypes),
    windup: false,
    revealedMoves: [...ks.revealedMoves],
    revealedTalents: [],
  };
}

function ownView(ks: KindrelState, opposingTypes: readonly TypeId[], data: BattleData): OwnKindrelView {
  const moveCosts: { moveId: MoveId; cost: number }[] = [];
  for (const em of ks.k.moves) {
    const def = data.moves.get(em.moveId);
    if (def) moveCosts.push({ moveId: em.moveId, cost: moveStaminaCost(def, em, ks) });
  }
  return {
    ...publicView(ks, opposingTypes),
    kindrel: structuredClone(ks.k),
    rosterIndex: ks.rosterIndex,
    moveCosts,
  };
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
  setup: { kind: SideView['kind']; format: SideView['format'] },
): SideView {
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
        return ks ? ownView(ks, foeTypes, data) : null;
      }),
      bench: own.roster
        .filter((ks) => !own.active.includes(ks.rosterIndex))
        .map((ks) => ownView(ks, foeTypes, data)),
      cp: own.cp,
      callIds: [],
    },
    foe: {
      active: foe.active.map((i) => {
        const ks = i === null ? undefined : foe.roster[i];
        return ks ? publicView(ks, ownTypes) : null;
      }),
      revealedBench: foe.roster
        .filter((ks) => ks.revealed && !foe.active.includes(ks.rosterIndex))
        .map((ks) => publicView(ks, ownTypes)),
      rosterSize: foe.roster.length,
      cp: foe.cp,
    },
    field: {
      weather: WEATHER_TO_FIELD[currentWeather(state.field)],
      terrain: currentTerrain(state.field),
      turn: state.turn,
      sideConditions: [conditionsView(state.field, 0), conditionsView(state.field, 1)],
    },
  };
}
