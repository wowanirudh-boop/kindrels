/**
 * What an agent may see (C13): its own side in full, the foe only as a human could. Built
 * for both sides before either command is collected, so collection order leaks nothing.
 *
 * A minimal builder for the singles core; the full view (scouting knowledge, determinize,
 * previews) belongs to the view track.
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
import { expertiseAgainst } from './damage';
import { moveStaminaCost } from './stamina';
import { activeAt, type BattleState, foeOf, type KindrelState, maxHp, STAGE_STATS } from './state';

/**
 * The own-side view. Its two extra fields (the roster index a switch names, and each
 * equipped move's current stamina cost) are now in the OwnKindrelView contract; this alias
 * stays until the battle effects track tidies it.
 */
export interface CoreOwnKindrelView extends OwnKindrelView {
  rosterIndex: number;
  moveCosts: { moveId: MoveId; cost: number }[];
}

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
    volatiles: [],
    stages: nonZeroStages(ks),
    expertiseBonus: expertiseAgainst(ks.k.expertise, opposingTypes),
    windup: false,
    revealedMoves: [...ks.revealedMoves],
    revealedTalents: [],
  };
}

function ownView(ks: KindrelState, opposingTypes: readonly TypeId[], data: BattleData): CoreOwnKindrelView {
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

export function buildSideView(
  state: BattleState,
  side: SideId,
  data: BattleData,
  setup: {
    kind: SideView['kind'];
    format: SideView['format'];
    weather: SideView['field']['weather'];
    terrain: SideView['field']['terrain'];
  },
): SideView {
  const own = state.sides[side];
  const foe = state.sides[foeOf(side)];
  const foeActive = activeAt(state, foeOf(side), 0);
  const ownActive = activeAt(state, side, 0);
  const foeTypes = foeActive?.k.types ?? [];
  const ownTypes = ownActive?.k.types ?? [];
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
      weather: setup.weather,
      terrain: setup.terrain,
      turn: state.turn,
      sideConditions: [{}, {}],
    },
  };
}
