/**
 * Damage previews and `forecast` (combat draft §3.13; REVIEW.md C13). Both work from a
 * `SideView` only and draw no randomness: they return expected values and probabilities over
 * every roll, crit and miss.
 */
import type {
  BattleAction,
  BattleData,
  ExpectedOutcome,
  Forecast,
  SideId,
  SideView,
  SlotIndex,
  SlotRef,
  TurnCommand,
} from '../../../contracts/battle';
import type { MoveId } from '../../../contracts/ids';
import type { MoveDef } from '../../../contracts/move';
import { DEFAULT_EFFECTS } from '../effects/kinds';
import { COMBO_POWER_MUL } from '../features/rules';
import {
  atLeast,
  convolve,
  type Dist,
  expected,
  type Fighter,
  fighterAt,
  hitDist,
  hitMean,
  maybe,
  type ViewPriors,
  viewSpeed,
} from './estimate';

export interface DamagePreview {
  /** Lowest and highest damage when it hits (0 when it cannot). */
  min: number;
  max: number;
  /** Expected damage, misses included. */
  expected: number;
  /** Chance it knocks the target out from its (estimated) HP. */
  koChance: number;
  hitChance: number;
}

/** The damage one move would do from `user` to `target`, as the view sees it. */
export function previewDamage(
  view: SideView,
  user: SlotRef,
  moveId: MoveId,
  target: SlotRef,
  data: BattleData,
  priors?: ViewPriors,
): DamagePreview {
  const none: DamagePreview = { min: 0, max: 0, expected: 0, koChance: 0, hitChance: 0 };
  const a = fighterAt(view, user, priors);
  const b = fighterAt(view, target, priors);
  const move = data.moves.get(moveId);
  if (!a || !b || !move || b.hp <= 0) return none;
  const em = a.moves.find((m) => m.moveId === moveId);
  const d = hitDist(view, data, a, b, move, em, {}, priors?.registry ?? DEFAULT_EFFECTS);
  const hits = [...d.entries()].filter(([v]) => v > 0);
  if (hits.length === 0) return none;
  const hitP = hits.reduce((s, [, p]) => s + p, 0);
  return {
    min: Math.min(...hits.map(([v]) => v)),
    max: Math.max(...hits.map(([v]) => v)),
    expected: expected(d),
    koChance: atLeast(d, b.hp),
    hitChance: hitP,
  };
}

/** A fast expected-damage estimate (middle roll); what the Greedy agent ranks moves by. */
export function expectedDamage(
  view: SideView,
  user: SlotRef,
  moveId: MoveId,
  target: SlotRef,
  data: BattleData,
  priors?: ViewPriors,
  powerMul = 1,
): number {
  const a = fighterAt(view, user, priors);
  const b = fighterAt(view, target, priors);
  const move = data.moves.get(moveId);
  if (!a || !b || !move || b.hp <= 0) return 0;
  const em = a.moves.find((m) => m.moveId === moveId);
  return Math.min(
    b.hp,
    hitMean(view, data, a, b, move, em, { powerMul }, priors?.registry ?? DEFAULT_EFFECTS),
  );
}

interface Attack {
  user: Fighter;
  priority: number;
  speed: number;
  hits: { move: MoveDef; target: SlotRef; powerMul: number; spread: number }[];
}

const key = (r: SlotRef) => `${r.side}:${r.slot}`;

function foeSlots(view: SideView, side: SideId, priors?: ViewPriors): SlotRef[] {
  const foe: SideId = side === 0 ? 1 : 0;
  const n = foe === view.side ? view.own.active.length : view.foe.active.length;
  const out: SlotRef[] = [];
  for (let slot = 0; slot < n; slot++) {
    const f = fighterAt(view, { side: foe, slot: slot as SlotIndex }, priors);
    if (f && f.hp > 0) out.push(f.ref);
  }
  return out;
}

function attackOf(
  view: SideView,
  data: BattleData,
  side: SideId,
  action: BattleAction,
  priors?: ViewPriors,
): Attack | null {
  if (action.kind !== 'move' && action.kind !== 'combo') return null;
  const user = fighterAt(view, { side, slot: action.slot }, priors);
  if (!user || user.hp <= 0) return null;
  const foes = foeSlots(view, side, priors);
  if (foes.length === 0) return null;
  const aim = (move: MoveDef): { targets: SlotRef[]; spread: number } => {
    if (move.target === 'allFoes' || move.target === 'allOthers')
      return { targets: foes, spread: foes.length > 1 ? 0.75 : 1 };
    if (move.target !== 'foe' && move.target !== 'anyOther' && move.target !== 'randomFoe')
      return { targets: [], spread: 1 };
    const t = action.target && action.target.side !== side ? action.target : foes[0];
    return { targets: t ? [t] : [], spread: 1 };
  };
  let moves: MoveDef[];
  let powerMul = 1;
  if (action.kind === 'move') {
    const m = data.moves.get(action.moveId);
    moves = m ? [m] : [];
  } else {
    const own = side === view.side ? view.own.active[action.slot]?.kindrel.combos : undefined;
    const parts =
      own?.find((c) => c.comboId === action.comboId)?.components ??
      data.combos.get(action.comboId)?.components ??
      [];
    moves = parts.map((id) => data.moves.get(id)).filter((m): m is MoveDef => m !== undefined);
    powerMul = data.combos.get(action.comboId)?.powerMul ?? COMBO_POWER_MUL;
  }
  if (moves.length === 0) return null;
  const hits: Attack['hits'] = [];
  for (const move of moves) {
    const { targets, spread } = aim(move);
    for (const target of targets) hits.push({ move, target, powerMul, spread });
  }
  const priority =
    action.kind === 'combo' ? Math.min(...moves.map((m) => m.priority)) - 1 : (moves[0] as MoveDef).priority;
  return { user, priority, speed: viewSpeed(user), hits };
}

/**
 * The C13 `forecast`, bound to the catalog: the expected HP loss and faint chance per slot if
 * both sides play these commands. Attacks run in priority, then Speed order; a later attacker
 * acts only with the chance it is still standing.
 */
export function makeForecast(data: BattleData, priors?: ViewPriors): Forecast {
  const registry = priors?.registry ?? DEFAULT_EFFECTS;
  return (view: SideView, commands: readonly [TurnCommand, TurnCommand]): ExpectedOutcome => {
    const attacks: Attack[] = [];
    for (const side of [0, 1] as const)
      for (const a of commands[side].actions) {
        const atk = attackOf(view, data, side, a, priors);
        if (atk) attacks.push(atk);
      }
    attacks.sort((a, b) => b.priority - a.priority || b.speed - a.speed);
    const dists = new Map<string, Dist>();
    const fighterOf = new Map<string, Fighter>();
    for (const side of [0, 1] as const) {
      const n = side === view.side ? view.own.active.length : view.foe.active.length;
      for (let slot = 0; slot < n; slot++) {
        const f = fighterAt(view, { side, slot: slot as SlotIndex }, priors);
        if (f) {
          fighterOf.set(key(f.ref), f);
          dists.set(key(f.ref), new Map([[0, 1]]));
        }
      }
    }
    for (const atk of attacks) {
      const mine = dists.get(key(atk.user.ref)) as Dist;
      const alive = atk.user.hp > 0 ? 1 - atLeast(mine, atk.user.hp) : 0;
      for (const h of atk.hits) {
        const target = fighterOf.get(key(h.target));
        if (!target || target.hp <= 0) continue;
        const em = atk.user.moves.find((m) => m.moveId === h.move.id);
        const d = hitDist(
          view,
          data,
          atk.user,
          target,
          h.move,
          em,
          { powerMul: h.powerMul, spread: h.spread },
          registry,
        );
        dists.set(key(h.target), convolve(dists.get(key(h.target)) as Dist, maybe(d, alive), target.hp));
      }
    }
    const out: ExpectedOutcome = { hpLossPct: [[], []], faintChance: [[], []] };
    for (const side of [0, 1] as const) {
      const n = side === view.side ? view.own.active.length : view.foe.active.length;
      for (let slot = 0; slot < n; slot++) {
        const k = key({ side, slot: slot as SlotIndex });
        const f = fighterOf.get(k);
        const d = dists.get(k);
        if (!f || !d || f.hp <= 0) {
          out.hpLossPct[side].push(0);
          out.faintChance[side].push(0);
          continue;
        }
        out.hpLossPct[side].push((expected(d) * 100) / f.maxHp);
        out.faintChance[side].push(atLeast(d, f.hp));
      }
    }
    return out;
  };
}
