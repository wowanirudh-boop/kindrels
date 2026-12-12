/**
 * World and regions (world-regions draft §3–4; design document §4 v0.55; REVIEW.md C1,
 * C15, C16, C26, D13, O5). The engine and validators are world-regions' (T6, T16).
 */
import type { LevelBand, RegionStatus, RelLevel } from './bands';
import type { AreaId, FlagId, FormId, HabitatId, HallId, ItemId, QuestId, RegionId } from './ids';

/** The six climates. Every region, advanced ones included, has zones of all six (v0.55). */
export const CLIMATES = ['hot', 'cold', 'plains', 'arid', 'coast', 'forest'] as const;
export type Climate = (typeof CLIMATES)[number];

export const FIELD_WEATHERS = [
  'clear',
  'rain',
  'storm',
  'fog',
  'snow',
  'sandstorm',
  'heat',
  'wind',
  'starfall',
] as const;
/** Weather at a spot in the world; combat maps it to battle weather. */
export type FieldWeather = (typeof FIELD_WEATHERS)[number];

export const PERIODS = ['morning', 'day', 'evening', 'night'] as const;
export type Period = (typeof PERIODS)[number];

/** Traversal capabilities, each granted by an item (no riding, design document §26). */
export const CAPABILITIES = ['water', 'climb', 'light', 'sand', 'dive', 'dig', 'skate'] as const;
export type Capability = (typeof CAPABILITIES)[number];

export const AREA_KINDS = ['town', 'route', 'interior', 'underground', 'hall', 'venue'] as const;
export type AreaKind = (typeof AREA_KINDS)[number];

export const HABITAT_METHODS = ['walk', 'water', 'fish', 'dive', 'dig', 'shake', 'static'] as const;
export type HabitatMethod = (typeof HABITAT_METHODS)[number];

export type Rarity = 'common' | 'uncommon' | 'rare' | 'very-rare';

/** One weighted weather outcome; weights are positive integers. */
export interface WeatherWeight {
  weather: FieldWeather;
  weight: number;
}
/** A weather roll table: one climate's default, or a zone's override. */
export type WeatherTable = readonly WeatherWeight[];

/** A climate zone inside an area. `weather` replaces the climate's default table there. */
export interface ClimateZone {
  rect: [number, number, number, number];
  climate: Climate;
  weather?: WeatherTable;
}

export interface RegionDef {
  id: RegionId;
  tier: 'standard' | 'advanced';
  /** Play order of an advanced region (1–3); standard regions are played in any order. */
  order?: 1 | 2 | 3;
  name: string;
  /** The signature landscape that gives the region its identity. */
  signature: Climate;
  /** Areas per climate; every one of the six must be non-empty (`missingClimates`). */
  climateMap: Record<Climate, AreaId[]>;
  hubArea: AreaId;
  venueArea: AreaId;
  /** The region's halls in story order (C26). */
  hallIds: HallId[];
  travelItems: { capability: Capability; itemId: ItemId }[];
}

/** An Area's metadata; the compiled map itself is world-regions' format. */
export interface AreaMeta {
  id: AreaId;
  /** 'hub' for the university hub. */
  regionId: RegionId | 'hub';
  kind: AreaKind;
  name: string;
  /** Required for outdoor and underground areas. */
  climate?: Climate;
  climateZones?: ClimateZone[];
}

export interface HabitatSlot {
  formId: FormId;
  weight: number;
  /** Fixed share of eligible encounters out of 1,000. Ordinary slots share the rest by weight. */
  chancePerMille?: number;
  relLevel: RelLevel;
  periods?: Period[];
  weather?: FieldWeather[];
  rarity: Rarity;
}

/** A spawn pool for one biome and climate, e.g. mangrove shallows on the coast. */
export interface HabitatDef {
  id: HabitatId;
  regionId: RegionId;
  climate: Climate;
  biome: string;
  underground: boolean;
  method: HabitatMethod;
  slots: HabitatSlot[];
}

/** A region's catalog membership (owned by creature-design, `content/catalog/<region>.ts`). */
export interface RegionCatalog {
  regionId: RegionId;
  exclusive: FormId[];
  shared: FormId[];
}

export interface WildEncounter {
  formId: FormId;
  level: number;
  regionId: RegionId;
  areaId: AreaId;
  habitatId: HabitatId;
  climate: Climate;
  weather: FieldWeather;
  period: Period;
}

/** What an excavation roll can give (world-regions draft §3.7). */
export const DIG_KINDS = ['mineral', 'catalyst', 'fossil', 'astra', 'encounter'] as const;
export type DigKind = (typeof DIG_KINDS)[number];

/** One entry of an excavation table: picked by weight, then one of its items uniformly. */
export interface DigEntry {
  kind: DigKind;
  weight: number;
  /** Items of this kind, one picked uniformly; none for `encounter`. */
  itemIds?: readonly ItemId[];
}
/** An excavation table (content `content/items/excavation.ts`). */
export type DigTable = readonly DigEntry[];

/** What a `discover` event names; `WorldState.discoveries` keeps the ids per kind. */
export const DISCOVERY_KINDS = ['area', 'habitat', 'dig', 'climate'] as const;
export type DiscoveryKind = (typeof DISCOVERY_KINDS)[number];

/** Per-region state in the `world` save slice. */
export interface RegionState {
  status: RegionStatus;
  /** k when the region was first entered; stored with the band so retuning never moves it. */
  completedAtEntry: number;
  band: LevelBand;
  visitedAreas: AreaId[];
}

/** The `world` save slice. Flags live in their own `flags` slice (C15). */
export interface WorldState {
  regions: Partial<Record<RegionId, RegionState>>;
  /** The region of the current expedition, if any. */
  activeRegion: RegionId | null;
  position: { areaId: AreaId; x: number; y: number; facing: 'up' | 'down' | 'left' | 'right' };
  respawn: AreaId;
  gameDay: number;
  /** Quest stages reached. */
  quests: Partial<Record<QuestId, number>>;
  /** Steps walked in total (dig spots refill by it). Slice v2; absent reads as 0. */
  stepsWalked?: number;
  /** The `stepsWalked` count at each dig spot's last dig, by spot key. Slice v2. */
  digLedger?: Partial<Record<string, number>>;
  /** First discoveries, by kind, in the order made. Slice v2. */
  discoveries?: Partial<Record<DiscoveryKind, string[]>>;
  /**
   * The player's look: a player preset id (`player-a` …), chosen at new game. Slice v3; absent
   * reads as the default preset. An id, not an index, so reordering the presets moves no one.
   */
  playerLook?: string;
}

/** The `flags` save slice: script flags and variables, region-namespaced by id. */
export type FlagState = Partial<Record<FlagId, boolean | number>>;

/** Events the world emits to progression, story and the lifetime record. */
export interface WorldEvents {
  step: { areaId: AreaId; distance: number };
  discover: { kind: DiscoveryKind; id: string };
  enterRegion: { regionId: RegionId; first: boolean };
  questStage: { questId: QuestId; stage: number };
}

/** The climates a region's `climateMap` leaves empty; the six-climate rule wants none. */
export function missingClimates(region: Pick<RegionDef, 'climateMap'>): Climate[] {
  return CLIMATES.filter((c) => !(region.climateMap[c]?.length > 0));
}
