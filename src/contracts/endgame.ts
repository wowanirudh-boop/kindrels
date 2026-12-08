/**
 * Endgame data (design document §23 v0.45; owner answers M4b, M5b and M6; track T27): the
 * legendary sites of the rare expeditions and the post-game battle facilities. Content files
 * hold the data; the engine (src/engine/endgame) runs it.
 */
import type { PerMille } from './bands';
import type { BattleFormat, BattleRestriction } from './battle';
import type { AreaId, FlagId, FormId, HabitatId, ItemId, MoveId, RegionId } from './ids';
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

/**
 * The battle style a facility runs (§17 v0.35 formats; track ENDGAME). Absent means a
 * standard knockout battle.
 * - `boss`: one opponent whose single active Kindrel acts `actionsPerTurn` times a turn;
 * - `survive`: the player wins by lasting `turns` turns with a Kindrel standing;
 * - `guard`: doubles; the entry's second Kindrel (slot 1) is the ward, and its fall loses (the
 *   opponents may fight below the entry's level: `foeLevelBonus` is then negative);
 * - `endurance`: HP, status and stamina carry from battle to battle inside a set (item healing
 *   only), and everything is restored at the set's end;
 * - `restricted`: a move and command restriction per set (the last one repeats);
 * - `coop`: doubles beside a partner trainer (one per run, in turn), against two opponents.
 */
export type FacilityStyle =
  | { readonly kind: 'standard' }
  | { readonly kind: 'boss'; readonly actionsPerTurn: number; readonly foeLevelBonus: number }
  | { readonly kind: 'survive'; readonly turns: number; readonly foeLevelBonus: number }
  | { readonly kind: 'guard'; readonly foeLevelBonus: number; readonly cover?: boolean }
  | { readonly kind: 'endurance' }
  | { readonly kind: 'restricted'; readonly bySet: readonly BattleRestriction[] }
  | { readonly kind: 'coop'; readonly partners: readonly FacilityPartner[] };

/** A co-op facility's partner trainer: a name and title; its team is generated per run. */
export interface FacilityPartner {
  readonly name: string;
  readonly title: string;
}

/** A roster rule on a facility's entry (restricted rosters, §17). */
export type FacilityEntryRule =
  /** Every entrant shares at least one type. */
  { readonly kind: 'sharedType' };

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
  /** The battle style (absent: standard knockout). */
  readonly style?: FacilityStyle;
  /** A roster rule on the entry (absent: none beyond the fields above). */
  readonly entryRule?: FacilityEntryRule;
  /** One line for the hub: what the venue asks of the player. */
  readonly blurb?: string;
}

// ---- Tournaments (§23 v0.45 "facilities and tournaments") ---------------------------------

/**
 * A bracket tournament venue (track ENDGAME): single elimination on the World Arena's bracket
 * engine, the player against `size − 1` generated entrants, semi-final losers playing for third.
 */
export interface TournamentDef {
  /** A content id, e.g. `crown-circuit`. */
  readonly id: string;
  readonly name: string;
  /** Bracket size, a power of two (the player included). */
  readonly size: number;
  readonly format: BattleFormat;
  /** Kindrels the player enters with, locked for the cup. */
  readonly entrySize: number;
  /** The player's Kindrels fight at this level (battle copies). */
  readonly level: number;
  /**
   * The entrants' level by round (from the first round; the last repeats): the field grows
   * stronger as the cup goes on. Absent: `level`.
   */
  readonly foeLevelByRound?: readonly number[];
  /** Entrants' AI tier by round (from the first round; the last repeats). */
  readonly aiTierByRound: readonly AiTier[];
  /** Names the generated entrants draw from. */
  readonly names: readonly string[];
  /** First-time rewards by finish: granted once, the first time the player finishes this high. */
  readonly rewards: readonly { readonly finish: number; readonly itemId: ItemId; readonly count: number }[];
  readonly blurb: string;
}

// ---- Grandmaster tactical trials (§23 v0.45) ----------------------------------------------

/** A Kindrel of a trial's set team. Without `moves` it equips the last four it knows. */
export interface TrialKindrelDef {
  readonly formId: FormId;
  readonly level: number;
  readonly moves?: readonly MoveId[];
}

/**
 * How a trial is won, on top of the battle's own end (track ENDGAME):
 * - `defeatAll`: knock out every foe;
 * - `survive`: last `turns` turns with a Kindrel standing;
 * - `guard`: doubles; win while the Kindrel in slot 1 (the ward) never falls.
 */
export type TrialObjective =
  | { readonly kind: 'defeatAll' }
  | { readonly kind: 'survive'; readonly turns: number }
  | { readonly kind: 'guard' };

/** Extra conditions a won trial battle must also meet. */
export interface TrialConditions {
  /** Win in at most this many turns. */
  readonly maxTurns?: number;
  /** None of the player's Kindrels may be knocked out. */
  readonly noFaints?: boolean;
}

/**
 * A grandmaster tactical trial: a hand-authored scenario with set teams on both sides, a fixed
 * seed and conditions. The player's own Kindrels stay home; the trial lends its team.
 */
export interface TrialDef {
  /** A content id, e.g. `trial-first-light`. */
  readonly id: string;
  readonly name: string;
  /** The scenario as the grandmaster states it (one or two short lines). */
  readonly brief: string;
  /** The solving idea, shown after a second failure. */
  readonly hint: string;
  readonly format: BattleFormat;
  readonly player: readonly TrialKindrelDef[];
  readonly foe: readonly TrialKindrelDef[];
  readonly foeName: string;
  readonly foeTitle: string;
  readonly foeAiTier: AiTier;
  /** The foe's single active Kindrel acts this many times a turn (a boss scenario). */
  readonly foeActionsPerTurn?: number;
  readonly objective: TrialObjective;
  readonly conditions: TrialConditions;
  readonly restriction?: BattleRestriction;
  /** The battle's seed: the same trial always plays out the same way for the same commands. */
  readonly seed: number;
  /** A trial cleared before this one opens; null for the first ones. */
  readonly requires: string | null;
  /** Granted the first time the trial is cleared. */
  readonly reward: { readonly itemId: ItemId; readonly count: number };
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
