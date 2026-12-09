/**
 * The skill audit's sections (track SKILL-AUDIT). `run.mjs <section> [slice]` runs one and
 * writes its JSON under planning/skill-audit/data/; `run.mjs render` turns the JSON into
 * planning/skill-audit/results.md. The pinning test runs the `smoke` scale of a few sections.
 */
import type { Difficulty } from '../../src/contracts/trainer';
import { ABLATIONS, type Arm } from './core';
import { crownCells, facilityCells, trialCells } from './endgame';
import { allOpponents, CATEGORIES, type Category } from './opponents';
import { type Cell, masherSweep, measureOpp, SEED, type Variant } from './skill';
import { bossArchetypes, repetition, routeGrass, trainerTeams } from './static';
import { naturalRuns } from './xp';

export interface AuditScale {
  name: 'smoke' | 'full';
  runs: Record<Category, number>;
  /** Opponents per category kept (smoke only). */
  limit?: number;
  sweepRuns: number;
  ablationRuns: number;
  difficultyRuns: number;
  endgameSaves: number;
  trialExtra: number;
  xpRuns: number;
}

export const SCALES: Record<'smoke' | 'full', AuditScale> = {
  smoke: {
    name: 'smoke',
    runs: {
      wild: 1,
      route: 1,
      hallTrainer: 1,
      hallLeader: 1,
      rival: 1,
      factionLeader: 1,
      bracket: 1,
      council: 1,
      champion: 1,
    },
    limit: 2,
    sweepRuns: 1,
    ablationRuns: 1,
    difficultyRuns: 1,
    endgameSaves: 1,
    trialExtra: 0,
    xpRuns: 1,
  },
  full: {
    name: 'full',
    runs: {
      wild: 4,
      route: 4,
      hallTrainer: 4,
      hallLeader: 6,
      rival: 6,
      factionLeader: 8,
      bracket: 4,
      council: 4,
      champion: 8,
    },
    sweepRuns: 6,
    ablationRuns: 4,
    difficultyRuns: 4,
    endgameSaves: 24,
    trialExtra: 23,
    xpRuns: 2,
  },
};

/** §1: the arms and level offsets every category is measured with. */
export const SKILL_VARIANTS: readonly Variant[] = [
  { arm: 'masher', delta: 0 },
  { arm: 'masher', delta: 5 },
  { arm: 'masher', delta: 10 },
  { arm: 'first', delta: 0 },
  { arm: 't2', delta: 0 },
  { arm: 't2', delta: 5 },
  { arm: 't2', delta: 10 },
  { arm: 't4', delta: 0 },
];

/** §2: the masher's level offsets tried, in order, until it wins 80%. */
export const SWEEP_DELTAS = [0, 2, 4, 6, 8, 10, 12, 15, 18, 21, 25, 30, 40] as const;
export const SWEEP_CATS: readonly Category[] = ['hallLeader', 'rival', 'factionLeader', 'champion'];

/** §3: the smart tier stripped of one tool at a time, on the boss battles. */
export const ABLATION_CATS: readonly Category[] = ['hallLeader', 'rival', 'factionLeader', 'champion'];
export const ABLATION_VARIANTS: readonly Variant[] = [
  { arm: 't4', delta: 0 },
  ...ABLATIONS.map((a) => ({ arm: 't4' as Arm, delta: 0, ablate: a })),
];

/** §6: the difficulties besides Normal (Normal is §1), on the boss battles. */
export const DIFFICULTY_CATS: readonly Category[] = ['hallLeader', 'rival', 'factionLeader', 'champion'];
export const DIFFICULTY_VARIANTS: readonly Variant[] = [
  { arm: 'masher', delta: 0 },
  { arm: 'masher', delta: 10 },
  { arm: 't2', delta: 0 },
  { arm: 't4', delta: 0 },
];

const take = <T>(xs: T[], scale: AuditScale) => (scale.limit ? xs.slice(0, scale.limit) : xs);

export function skillSection(cat: Category, scale: AuditScale): Cell[] {
  return take(allOpponents([cat]), scale).flatMap((o) =>
    measureOpp(o, SKILL_VARIANTS, scale.runs[cat], 'normal'),
  );
}

export interface SweepRow {
  opp: string;
  cat: string;
  k: number;
  label: string;
  /** Smallest offset with the masher at 50% and at 80% (null: not within the sweep). */
  d50: number | null;
  d80: number | null;
  curve: [number, number][];
}

export function sweepSection(cat: Category, scale: AuditScale): SweepRow[] {
  return take(allOpponents([cat]), scale).map((o) => {
    const { curve } = masherSweep(o, SWEEP_DELTAS, scale.sweepRuns, 0.8);
    const first = (t: number) => curve.find(([, r]) => r >= t)?.[0] ?? null;
    return { opp: o.id, cat: o.cat, k: o.k, label: o.label, d50: first(0.5), d80: first(0.8), curve };
  });
}

export function ablationSection(cat: Category, scale: AuditScale): Cell[] {
  return take(allOpponents([cat]), scale).flatMap((o) =>
    measureOpp(o, ABLATION_VARIANTS, scale.ablationRuns, 'normal'),
  );
}

export function difficultySection(difficulty: Difficulty, scale: AuditScale): Cell[] {
  return take(allOpponents(DIFFICULTY_CATS), scale).flatMap((o) =>
    measureOpp(o, DIFFICULTY_VARIANTS, scale.difficultyRuns, difficulty),
  );
}

export function endgameSection(scale: AuditScale) {
  const arms: Arm[] = ['masher', 'first', 't2', 't4'];
  return {
    facilities: facilityCells(arms, scale.endgameSaves),
    trials: trialCells(arms, scale.trialExtra),
    crown: crownCells(arms, scale.endgameSaves),
  };
}

export function xpSection(scale: AuditScale) {
  return naturalRuns(scale.xpRuns, SEED);
}

export function staticSection() {
  const rows = trainerTeams();
  return { repetition: repetition(rows), archetypes: bossArchetypes(rows), grass: routeGrass() };
}

export const SECTIONS = ['skill', 'sweep', 'ablation', 'difficulty', 'endgame', 'xp', 'static'] as const;
export type Section = (typeof SECTIONS)[number];

/** The slices a section runs in (one JSON file each), so each stays a few minutes long. */
export const SLICES: Record<Section, readonly string[]> = {
  skill: CATEGORIES,
  sweep: SWEEP_CATS,
  ablation: ABLATION_CATS,
  difficulty: ['casual', 'hard', 'master'],
  endgame: ['all'],
  xp: ['all'],
  static: ['all'],
};

export function runSection(section: Section, slice: string, scale: AuditScale): unknown {
  switch (section) {
    case 'skill':
      return skillSection(slice as Category, scale);
    case 'sweep':
      return sweepSection(slice as Category, scale);
    case 'ablation':
      return ablationSection(slice as Category, scale);
    case 'difficulty':
      return difficultySection(slice as Difficulty, scale);
    case 'endgame':
      return endgameSection(scale);
    case 'xp':
      return xpSection(scale);
    case 'static':
      return staticSection();
  }
}
