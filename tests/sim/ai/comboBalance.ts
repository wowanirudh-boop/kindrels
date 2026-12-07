/**
 * The combo balance check (track T13c goal 5): with the owner's combo rules (full power,
 * summed cost, the higher priority, no repeat two turns in a row), how often each AI tier
 * uses combos, which combo it uses most, and how a team with combos fares against the same
 * team without them. Battles run through `runMany`, with T15's mirror teams.
 *
 * Two team kinds: `fixture`, T15's teams as they are (a third of the Kindrels carry one
 * catalog combo), and `full`, where every Kindrel carries two catalog combos whose four moves
 * fill its four move slots (the most combo-heavy loadout the rules allow).
 */

import { CONTENT } from '../../../content/index';
import type { BattleKindrel, BattleSetup, SideId } from '../../../src/contracts/battle';
import type { ComboId } from '../../../src/contracts/ids';
import type { PlayerCombo } from '../../../src/contracts/move';
import type { AiTier } from '../../../src/contracts/trainer';
import { runMany } from '../../../src/engine/battle/sim/runMany';
import { createRng } from '../../../src/engine/rng';
import { DATA, ITEM_DEFS, mirrorSetup, tierAgent } from './fixtures';

export type TeamKind = 'fixture' | 'full';

const RECIPES = [...CONTENT.combos.values()];

/** Every Kindrel carries two catalog combos; their four moves are its moves. */
function withFullCombos(setup: BattleSetup, seed: number): BattleSetup {
  const rng = createRng(seed).fork('combos');
  const give = (k: BattleKindrel, pick: PlayerCombo[]): BattleKindrel => {
    const moves = [...new Set(pick.flatMap((c) => c.components))].map((moveId) => ({ moveId }));
    return { ...k, moves, combos: pick };
  };
  const picks = setup.sides[0].roster.map(() => {
    const out: PlayerCombo[] = [];
    while (out.length < 2) {
      const r = rng.pick(RECIPES);
      const ids = new Set([...out.flatMap((c) => c.components), ...r.components]);
      if (out.some((c) => c.comboId === r.id) || ids.size !== (out.length + 1) * 2) continue;
      out.push({ comboId: r.id as ComboId, name: r.name, components: r.components, tier: 1, masteryPts: 0 });
    }
    return out;
  });
  const sides = setup.sides.map((s) => ({
    ...s,
    roster: s.roster.map((k, i) => give(k, structuredClone(picks[i] as PlayerCombo[]))),
  })) as unknown as BattleSetup['sides'];
  return { ...setup, sides };
}

/** The setup with side `side`'s combos removed (its moves stay). */
function withoutCombos(setup: BattleSetup, side: SideId): BattleSetup {
  const sides = [...setup.sides] as BattleSetup['sides'];
  sides[side] = { ...sides[side], roster: sides[side].roster.map((k) => ({ ...k, combos: [] })) };
  return { ...setup, sides };
}

function teamSetup(kind: TeamKind, seed: number, size: number): BattleSetup {
  const base = mirrorSetup(seed, { size });
  return kind === 'full' ? withFullCombos(base, seed) : base;
}

export interface TierUsage {
  tier: AiTier;
  battles: number;
  /** Side-turns played (one action per side per turn in singles). */
  turns: number;
  combos: number;
  /** Combos ÷ side-turns. */
  share: number;
  /** The most-used combo and its share of side-turns. */
  top: { comboId: string; share: number } | null;
  errors: number;
}

/** Mirror battles of a tier against itself, combos on both sides. */
export function comboUsage(tier: AiTier, kind: TeamKind, n: number, size: number, first: number): TierUsage {
  const s = runMany({
    count: n,
    setup: (i) => teamSetup(kind, first + i, size),
    agents: (i) => [
      tierAgent(tier, `a${tier}`, (first + i) * 2 + 1),
      tierAgent(tier, `b${tier}`, (first + i) * 2 + 2),
    ],
    data: DATA,
    createRng,
    features: { items: ITEM_DEFS },
    keepResults: true,
  });
  const byCombo = new Map<string, number>();
  let combos = 0;
  for (const r of s.results ?? [])
    for (const p of r.perKindrel)
      for (const u of p.comboUses) {
        combos += u.count;
        byCombo.set(u.comboId, (byCombo.get(u.comboId) ?? 0) + u.count);
      }
  const turns = s.totalTurns * 2;
  let top: TierUsage['top'] = null;
  for (const [comboId, c] of [...byCombo].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 1))
    top = { comboId, share: c / Math.max(1, turns) };
  return {
    tier,
    battles: s.battles,
    turns,
    combos,
    share: combos / Math.max(1, turns),
    top,
    errors: s.errors.length,
  };
}

export interface OnOff {
  tier: AiTier;
  battles: number;
  /** Wins of the side with combos. */
  wins: number;
  losses: number;
  draws: number;
  /** (wins + draws ÷ 2) ÷ battles. */
  rate: number;
  errors: number;
}

/** The same tier on both sides; one side's team has its combos removed (alternating sides). */
export function combosOnVsOff(tier: AiTier, kind: TeamKind, n: number, size: number, first: number): OnOff {
  const s = runMany({
    count: n,
    setup: (i) => withoutCombos(teamSetup(kind, first + i, size), i % 2 === 0 ? 1 : 0),
    agents: (i) => [
      tierAgent(tier, `a${tier}`, (first + i) * 2 + 1),
      tierAgent(tier, `b${tier}`, (first + i) * 2 + 2),
    ],
    data: DATA,
    createRng,
    features: { items: ITEM_DEFS },
    keepResults: true,
  });
  const out: OnOff = {
    tier,
    battles: s.battles,
    wins: 0,
    losses: 0,
    draws: 0,
    rate: 0,
    errors: s.errors.length,
  };
  (s.results ?? []).forEach((r, i) => {
    const on: SideId = i % 2 === 0 ? 0 : 1;
    if (r.winner === 'draw') out.draws++;
    else if (r.winner === on) out.wins++;
    else out.losses++;
  });
  out.rate = (out.wins + out.draws / 2) / Math.max(1, s.battles);
  return out;
}

/** The gate's bars. */
export const MAX_SINGLE_COMBO_SHARE = 0.5;
export const MAX_COMBOS_ON_RATE = 0.65;
