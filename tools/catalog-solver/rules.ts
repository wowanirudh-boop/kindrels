/**
 * The catalog plan's rules (creature-design §3.5, design document §4 v0.50; DECISIONS: 360
 * families for 800 forms). Every number the solver and the checks use is here.
 */
import { REGION_IDS, type RegionId, type TypeId } from '../../src/contracts/ids';

/**
 * Gate M4b (owner question Q2): the number of legendaries, all exclusive, an equal number per
 * region. Recommended 40 (5 per region); 24 and 56 also solve. Exclusive singles absorb the change,
 * so every region keeps 60 exclusive forms.
 */
export const LEGENDARY_COUNT = 40;

export interface CatalogRules {
  regions: readonly RegionId[];
  legendaryCount: number;
  /** Per region. */
  exclusivePerRegion: number;
  sharedPerRegion: number;
  exclusive: { three: number; two: number; regionalBranches: number };
  /** The shared pool. */
  shared: { multiBranch: number; multiBranchForms: number; three: number; two: number; singles: number };
  /** Shared tiers: [regions per form, forms in the tier]. */
  tiers: readonly (readonly [number, number])[];
  primaryTargets: Readonly<Record<TypeId, number>>;
  /** Share of dual-typed forms, and the allowed deviation. */
  dualShare: number;
  dualTolerance: number;
  /** Per region: each type on ≥ forms entries in ≥ families families (Astra: astraForms). */
  typeFloor: { forms: number; families: number; astraForms: number };
  /** Per region: no type on more than this share of the catalog. */
  typeCapShare: number;
  /** Regions a type leans towards (soft preference). */
  leans: Partial<Record<TypeId, readonly RegionId[]>>;
  /** A lean pulls a type up to this share of a leaning region's catalog, no further. */
  leanMaxShare: number;
  /** Stage mix tolerance (absolute share) around `stageTargets`. */
  stageMixTolerance: number;
  /** Primary-type targets may bend by this share when families force it (§3.5: ±15%); the solver hits them exactly. */
  typeTargetBend: number;
}

export type StageRole = 'stage1' | 'middle' | 'final' | 'single' | 'legendary';
export const STAGE_ROLES: readonly StageRole[] = ['stage1', 'middle', 'final', 'single', 'legendary'];

/** Primary-type targets (sum 800, §3.5). */
export const PRIMARY_TYPE_TARGETS: Readonly<Record<TypeId, number>> = {
  water: 66,
  normal: 60,
  grass: 60,
  bug: 56,
  fire: 48,
  terra: 44,
  rock: 42,
  air: 42,
  electric: 42,
  poison: 38,
  fighting: 38,
  psychic: 38,
  metal: 36,
  ice: 34,
  dark: 34,
  ghost: 34,
  light: 34,
  astra: 28,
  dragon: 26,
};

/** §3.5 stage mix: 266 / 106 / 334 / 54 / 40 of 800. */
export const STAGE_MIX: Readonly<Record<StageRole, number>> = {
  stage1: 266 / 800,
  middle: 106 / 800,
  final: 334 / 800,
  single: 54 / 800,
  legendary: 40 / 800,
};

export function catalogRules(legendaryCount = LEGENDARY_COUNT): CatalogRules {
  return {
    regions: REGION_IDS,
    legendaryCount,
    exclusivePerRegion: 60,
    sharedPerRegion: 140,
    exclusive: { three: 7, two: 12, regionalBranches: 6 },
    shared: { multiBranch: 4, multiBranchForms: 7, three: 50, two: 60, singles: 22 },
    tiers: [
      [8, 16],
      [6, 32],
      [4, 80],
      [3, 96],
      [2, 96],
    ],
    primaryTargets: PRIMARY_TYPE_TARGETS,
    dualShare: 0.55,
    dualTolerance: 0.03,
    typeFloor: { forms: 6, families: 2, astraForms: 4 },
    typeCapShare: 0.14,
    leans: { astra: ['starwell', 'sky-shelf', 'first-wilds'], ice: ['terrace', 'fjord'] },
    leanMaxShare: 0.09,
    stageMixTolerance: 0.03,
    typeTargetBend: 0.15,
  };
}

/** Exclusive singles per region: what is left of the 60 exclusive forms. */
export function exclusiveSingles(r: CatalogRules): number {
  const legends = r.legendaryCount / r.regions.length;
  return (
    r.exclusivePerRegion -
    legends -
    3 * r.exclusive.three -
    2 * r.exclusive.two -
    r.exclusive.regionalBranches
  );
}

/** Short slot-id prefixes per region. */
export const REGION_SLOT: Readonly<Record<RegionId, string>> = {
  tidewater: 'tw',
  terrace: 'te',
  starwell: 'sw',
  fjord: 'fj',
  canopy: 'ca',
  'sky-shelf': 'sk',
  'iron-capital': 'ic',
  'first-wilds': 'fw',
};

/**
 * Stage-mix targets implied by the structure: over all forms, and per region (exclusive forms
 * plus the shared entries at the shared pool's mix). With 40 legendaries the overall shares are
 * §3.5's exactly.
 */
export function stageTargets(r: CatalogRules): {
  overall: Record<StageRole, number>;
  region: Record<StageRole, number>;
} {
  const R = r.regions.length;
  const legends = r.legendaryCount / R;
  const ex: Record<StageRole, number> = {
    stage1: r.exclusive.three + r.exclusive.two,
    middle: r.exclusive.three,
    final: r.exclusive.three + r.exclusive.two + r.exclusive.regionalBranches,
    single: exclusiveSingles(r),
    legendary: legends,
  };
  const s = r.shared;
  const sh: Record<StageRole, number> = {
    stage1: s.multiBranch + s.three + s.two,
    middle: s.three,
    final: s.multiBranch * (s.multiBranchForms - 1) + s.three + s.two,
    single: s.singles,
    legendary: 0,
  };
  const shTotal = STAGE_ROLES.reduce((t, k) => t + sh[k], 0);
  const total = R * r.exclusivePerRegion + shTotal;
  const perRegion = r.exclusivePerRegion + r.sharedPerRegion;
  const overall = {} as Record<StageRole, number>;
  const region = {} as Record<StageRole, number>;
  for (const k of STAGE_ROLES) {
    overall[k] = (R * ex[k] + sh[k]) / total;
    region[k] = (ex[k] + (r.sharedPerRegion * sh[k]) / shTotal) / perRegion;
  }
  return { overall, region };
}
