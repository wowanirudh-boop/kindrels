/**
 * The skill-gap measurements (track SKILL-AUDIT §1–3, 6): each opponent is fought by each
 * variant (a player arm, a level offset from par, optionally an ablation) on the same seeds, so
 * the variants are paired: the same player team, the same foe team, the same battle seed.
 *
 * Par: the player's ace stands level with the foe's ace as the foe is built on Normal (the level
 * the campaign's band places that battle at); `delta` adds levels on top. On another difficulty
 * the player stays at the Normal par and the foe gets that difficulty's levels.
 */
import { CONTENT } from '../../content/index';
import type { RegionId } from '../../src/contracts/ids';
import type { Difficulty } from '../../src/contracts/trainer';
import { combine32, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import { REGION_BY_K } from '../balance/difficulty';
import { CATALOG_FORM_IDS } from '../balance/teams';
import {
  type Ablation,
  type Arm,
  aceLevel,
  addStats,
  type DecisionStats,
  emptyStats,
  fight,
  playerSize,
  playerTeam,
} from './core';
import { type Category, foeAgent, type Opp } from './opponents';

export const SEED = 2026_12_08;

export interface Variant {
  arm: Arm;
  delta: number;
  ablate?: Ablation;
}

export const variantKey = (v: Variant) =>
  `${v.arm}${v.delta ? `+${v.delta}` : ''}${v.ablate ? `/${v.ablate}` : ''}`;

/** One opponent × variant: summed over runs. */
export interface Cell {
  opp: string;
  cat: Category | string;
  k: number;
  label: string;
  variant: string;
  difficulty: Difficulty;
  games: number;
  wins: number;
  turns: number;
  faints: number;
  kos: number;
  oneHitKos: number;
  /** Battles decided (the winner led for good) by the end of turn 2. */
  decidedBy2: number;
  decidedAtSum: number;
  decidedGames: number;
  stats: DecisionStats;
  foeStats: DecisionStats;
  /** Player and foe ace levels (the last run's). */
  levels: [number, number];
  foeTier: number;
  errors: number;
}

const FAMILIES = [...CONTENT.families.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const usable = (f: (typeof FAMILIES)[number]) =>
  f.forms.every((id) => {
    const x = CONTENT.forms.get(id);
    return x !== undefined && !x.legendary && CATALOG_FORM_IDS.has(id);
  });

/** The player's family pool at k: every family of the regions played so far. */
export function playerPool(k: number): string[] {
  const seen = new Set(REGION_BY_K.slice(0, k + 1));
  const visited = FAMILIES.filter((f) => usable(f) && seen.has(f.homeRegion));
  return (visited.length >= 12 ? visited : FAMILIES.filter(usable)).map((f) => f.id);
}

export const runSeed = (opp: Opp, r: number) => deriveSeed(combine32(SEED, fnv1a32(opp.id)), r);

export function emptyCell(opp: Opp, v: Variant, difficulty: Difficulty): Cell {
  return {
    opp: opp.id,
    cat: opp.cat,
    k: opp.k,
    label: opp.label,
    variant: variantKey(v),
    difficulty,
    games: 0,
    wins: 0,
    turns: 0,
    faints: 0,
    kos: 0,
    oneHitKos: 0,
    decidedBy2: 0,
    decidedAtSum: 0,
    decidedGames: 0,
    stats: emptyStats(),
    foeStats: emptyStats(),
    levels: [0, 0],
    foeTier: 0,
    errors: 0,
  };
}

/** Every variant against one opponent, `runs` paired runs. */
export function measureOpp(
  opp: Opp,
  variants: readonly Variant[],
  runs: number,
  difficulty: Difficulty,
): Cell[] {
  const cells = variants.map((v) => emptyCell(opp, v, difficulty));
  const pool = playerPool(opp.k);
  for (let r = 0; r < runs; r++) {
    const s = runSeed(opp, r);
    const errors: string[] = [];
    let normalAce: number;
    let foe: ReturnType<Opp['build']>;
    try {
      normalAce = aceLevel(opp.build(s, 'normal').roster);
      foe = difficulty === 'normal' ? opp.build(s, 'normal') : opp.build(s, difficulty);
    } catch (e) {
      for (const c of cells) c.errors++;
      console.error(`[skill] ${opp.id} run ${r}: ${e instanceof Error ? e.message : String(e)}`);
      continue;
    }
    for (const [i, v] of variants.entries()) {
      const cell = cells[i] as Cell;
      const p = playerTeam({
        pool,
        size: playerSize(opp.k, opp.storyPos),
        k: opp.k,
        relPos: opp.relPos,
        storyPos: opp.storyPos,
        foeAce: normalAce,
        delta: v.delta,
        seed: s + 7,
        regionId: opp.region as RegionId,
        format: foe.format,
      });
      const out = fight({
        arm: v.arm,
        kind: opp.kind,
        format: foe.format,
        player: p.roster,
        playerCalls: p.team.callIds,
        foe: foe.roster.map((x) => ({ ...x })),
        foeCalls: foe.callIds,
        foeAgent: foeAgent(foe, s),
        seed: s,
        errors,
        ...(v.ablate ? { ablate: v.ablate } : {}),
      });
      if (!out) {
        cell.errors++;
        continue;
      }
      cell.games++;
      cell.wins += out.win;
      cell.turns += out.turns;
      cell.faints += out.faints;
      cell.kos += out.kos;
      cell.oneHitKos += out.oneHitKos;
      if (out.decidedAt !== null) {
        cell.decidedGames++;
        cell.decidedAtSum += out.decidedAt;
        if (out.decidedAt <= 2) cell.decidedBy2++;
      }
      cell.stats = addStats(cell.stats, out.stats);
      cell.foeStats = addStats(cell.foeStats, out.foeStats);
      cell.levels = [Math.max(...p.roster.map((x) => x.level)), aceLevel(foe.roster)];
      cell.foeTier = foe.aiTier;
    }
    if (errors.length) console.error(`[skill] ${opp.id} run ${r}: ${errors[0]}`);
  }
  return cells;
}

/**
 * The masher's level sweep (§2): the smallest offset over par at which the masher wins at least
 * `target` of `runs` battles, trying `deltas` in order (null when none does).
 */
export function masherSweep(
  opp: Opp,
  deltas: readonly number[],
  runs: number,
  target = 0.5,
): { delta: number | null; curve: [number, number][] } {
  const curve: [number, number][] = [];
  for (const d of deltas) {
    const [c] = measureOpp(opp, [{ arm: 'masher', delta: d }], runs, 'normal');
    const rate = c && c.games > 0 ? c.wins / c.games : 0;
    curve.push([d, rate]);
    if (rate >= target) return { delta: d, curve };
  }
  return { delta: null, curve };
}
