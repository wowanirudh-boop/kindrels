/**
 * Excavation loot tables (world-regions draft §3.7; REVIEW.md P12). With the Survey Pick a dig
 * spot rolls one table: an entry by weight, then one of its items uniformly. The shape is the
 * world track's `DigTable` (`kind`, `weight`, `itemIds`; track T16, `engine/world/traversal/
 * excavation.ts`), written here with plain strings because content imports contracts only.
 * Rare dig encounters come from the underground habitats, not from these tables.
 *
 * Pacing (the risk "excavation loot breaks evolution pacing"): with the standard weights a
 * six-spot cycle (about 2,400 steps walked) yields about 1.1 catalysts and 0.5 fossils.
 */
import type { RegionId } from '../../src/contracts/ids';

export interface ExcavationEntry {
  readonly kind: 'mineral' | 'catalyst' | 'fossil' | 'astra' | 'encounter';
  readonly weight: number;
  readonly itemIds?: readonly string[];
}
export type ExcavationTable = readonly ExcavationEntry[];

const MINERALS = ['raw-quartz', 'iron-nodule', 'copper-seam', 'salt-crystal', 'glow-amber'];
const CATALYSTS = [
  'kindling-core',
  'brine-pearl',
  'verdant-seed',
  'thunder-quartz',
  'rime-crystal',
  'gloam-feather',
  'halo-prism',
  'wyrmhide-flake',
  'echo-shell',
  'growth-knot',
];
const FOSSILS = ['fernspine-fossil', 'trilobe-cast', 'glider-imprint'];
const ASTRA = ['starfall-shard', 'comet-fragment', 'nebula-glass'];

/** The draft's example weights: minerals 70, catalysts 18, fossils 8, Astra stones 4. */
export const STANDARD_EXCAVATION: ExcavationTable = [
  { kind: 'mineral', weight: 70, itemIds: MINERALS },
  { kind: 'catalyst', weight: 18, itemIds: CATALYSTS },
  { kind: 'fossil', weight: 8, itemIds: FOSSILS },
  { kind: 'astra', weight: 4, itemIds: ASTRA },
];

/** Advanced regions dig deeper: fewer minerals, more fossils and Astra stones. */
export const ADVANCED_EXCAVATION: ExcavationTable = [
  { kind: 'mineral', weight: 62, itemIds: MINERALS },
  { kind: 'catalyst', weight: 20, itemIds: CATALYSTS },
  { kind: 'fossil', weight: 12, itemIds: FOSSILS },
  { kind: 'astra', weight: 6, itemIds: ASTRA },
];

/** The table each region's dig spots roll. */
export const REGION_EXCAVATION: Readonly<Record<RegionId, ExcavationTable>> = Object.freeze({
  tidewater: STANDARD_EXCAVATION,
  terrace: STANDARD_EXCAVATION,
  starwell: STANDARD_EXCAVATION,
  fjord: STANDARD_EXCAVATION,
  canopy: STANDARD_EXCAVATION,
  'sky-shelf': ADVANCED_EXCAVATION,
  'iron-capital': ADVANCED_EXCAVATION,
  'first-wilds': ADVANCED_EXCAVATION,
});
