/**
 * Endgame data (design document §23 v0.45; owner answers M4b, M5b and M6; track T27): the
 * legendary sites of the rare expeditions and the post-game battle facilities. Content files
 * hold the data; the engine (src/engine/endgame) runs it.
 */
import type { PerMille } from './bands';
import type { BattleFormat } from './battle';
import type { AreaId, FlagId, FormId, HabitatId, ItemId, RegionId } from './ids';
import type { AiTier, TrainerRole } from './trainer';

/** One condition that opens a rare expedition site; a site opens when all of its hold. */
export type ExpeditionCondition =
  /** The global championship is complete (the endgame opens after its epilogue). */
  | { readonly kind: 'globalChampionship' }
  /** A story flag is set, e.g. the scene where a story-linked legendary was fought. */
  | { readonly kind: 'flag'; readonly flag: FlagId }
  /** That region's championship is won. */
  | { readonly kind: 'regionTitle'; readonly regionId: RegionId }
  /** At least `count` of that region's legendaries are captured. */
  | { readonly kind: 'capturedInRegion'; readonly regionId: RegionId; readonly count: number };

/** A legendary's rare expedition site, one per legendary slot of the catalog plan. */
export interface LegendarySiteDef {
  /** The catalog plan's slot (`content/catalog/plan.json`, shape `legendary`), e.g. `tw-leg-01`. */
  readonly slot: string;
  readonly regionId: RegionId;
  /** The legendary's form, once the creature catalog fills the slot; null until then. */
  readonly formId: FormId | null;
  /** Where the expedition goes; null until the region's endgame site is built. */
  readonly siteArea: AreaId | null;
  /** The story scene's flag when the legendary is met and fought in the story; null otherwise. */
  readonly storyFlag: FlagId | null;
  /** The legendary's level as a position in the global band (k = 8), per mille. */
  readonly relLevel: PerMille;
  /** Wild battles on the way in, before the legendary. */
  readonly approachBattles: number;
  readonly requires: readonly ExpeditionCondition[];
}

/** How a facility sets levels: everyone at one level, or the player's Kindrels capped. */
export type FacilityLevelRule =
  | { readonly kind: 'fixed'; readonly level: number }
  | { readonly kind: 'cap'; readonly level: number };

/** An item granted the first time a run reaches `streak` wins (facilities never pay money, M6). */
export interface FacilityReward {
  readonly streak: number;
  readonly itemId: ItemId;
  readonly count: number;
}

/** A post-game battle facility: a venue with its own format and rules. */
export interface FacilityDef {
  /** A content id, e.g. `horizon-spire`. */
  readonly id: string;
  readonly name: string;
  /** The venue's area; null until it is built. */
  readonly venue: AreaId | null;
  readonly format: BattleFormat;
  /** Kindrels the player enters with; the entry is locked for the whole run. */
  readonly entrySize: number;
  /** Kindrels on each opponent's team. */
  readonly opponentSize: number;
  readonly levelRule: FacilityLevelRule;
  /** Battles in a set; after each set the player may rest, change moves, save and leave. */
  readonly setLength: number;
  /** Recovery between the battles of a set: a full heal, or item healing only (M1d). */
  readonly recovery: 'full' | 'items';
  readonly bansLegendaries: boolean;
  /** No family twice in the entry. */
  readonly uniqueFamilies: boolean;
  /** Opponent AI tier by set index; the last entry repeats. */
  readonly aiTierBySet: readonly AiTier[];
  /** Opponent role by set index (its kit and stage tables); the last entry repeats. */
  readonly roleBySet: readonly TrainerRole[];
  /** First-time streak rewards, in increasing streak order. */
  readonly rewards: readonly FacilityReward[];
}

/** An item a rare expedition grants the first (and only) time its legendary is captured. */
export interface ExpeditionReward {
  readonly itemId: ItemId;
  readonly count: number;
}

/**
 * A rare expedition's content (track LEGENDS): where it goes, what the board says about it, the
 * wildlife met on the way in, and what the capture brings besides the legendary.
 */
export interface ExpeditionDef {
  /** The legendary site's slot (`LegendarySiteDef.slot`). */
  readonly slot: string;
  /** The board's name for the expedition. */
  readonly title: string;
  /** One line on the destination and the legendary's sign there (no form name: spoiler-free). */
  readonly lead: string;
  /** The site area's habitats the approach battles draw from (never its dig spots). */
  readonly approachHabitats: readonly HabitatId[];
  /** Granted on the capture, once (a captured site never reopens). */
  readonly reward: readonly ExpeditionReward[];
}
