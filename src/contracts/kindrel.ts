/**
 * The persistent Kindrel (REVIEW.md C4; creatures-progression draft §3.10–3.11). Player
 * and NPC Kindrels use the same type. The save layer wraps it with its own version; the
 * record here carries no version field. Derived values (stats, talent points, expertise
 * bonus, mastery ranks) are never stored.
 */
import type { BattleKind, BattleKindrel } from './battle';
import type { ContentDb } from './content';
import type { ExpertisePoints } from './expertise';
import type {
  AreaId,
  ClassId,
  ComboId,
  FormId,
  HabitatId,
  ItemId,
  KindrelUid,
  MoveId,
  RegionId,
  TalentId,
  TrainerId,
  TypeId,
} from './ids';
import type { LibraryEntry, PlayerCombo } from './move';
import type { MajorStatusId } from './statuses';
import type { KitTier } from './trainer';

/** 'npc' marks a Kindrel issued to an NPC team; its region is the NPC's. */
export const CAPTURE_METHODS = ['beam', 'starter', 'gift', 'excavation', 'legendary', 'npc'] as const;
export type CaptureMethod = (typeof CAPTURE_METHODS)[number];

/** How and where a Kindrel joined; the region is permanent (§3) and decides hall eligibility. */
export interface CaptureRecord {
  method: CaptureMethod;
  regionId: RegionId;
  areaId?: AreaId;
  habitatId?: HabitatId;
  gameDay: number;
  /** Wall-clock milliseconds, passed in by the game layer. */
  realTime: number;
  level: number;
  formId: FormId;
  orbId?: ItemId;
  classId?: ClassId;
  originalTrainer: TrainerId;
}

export interface NotableEntry {
  kind: string;
  gameDay: number;
  regionId: RegionId;
  text: string;
  pinned?: boolean;
}

/** The lifetime record (§23 v0.46). It never feeds evolution or stats. */
export interface History {
  battles: Partial<Record<BattleKind, { fought: number; won: number; lost: number }>>;
  kosDealt: number;
  kosTaken: number;
  regionsVisited: RegionId[];
  championships: { regionId: RegionId | 'world'; gameDay: number }[];
  evolutions: { from: FormId; to: FormId; level: number; regionId: RegionId; gameDay: number }[];
  /** Forms met, as a base64 bitset by form index. */
  formsMet: string;
  combosCreated: { comboId: ComboId; gameDay: number }[];
  /** Capped; the oldest unpinned entries are dropped first. */
  notable: NotableEntry[];
  /**
   * Moves mastered (top mastery rank), in order (design document §23 v0.46: "mastered moves";
   * track CHAMP). Absent until the first one, so older records keep their shape.
   */
  movesMastered?: { moveId: MoveId; gameDay: number }[];
}

export interface Loadout {
  moves: (MoveId | null)[];
  combos: (ComboId | null)[];
}

/** The level cap (design document §9 v0.11). Levels run 1..LEVEL_CAP. */
export const LEVEL_CAP = 1000;

export interface Kindrel {
  uid: KindrelUid;
  formId: FormId;
  nickname?: string;
  /** 1..`LEVEL_CAP`. */
  level: number;
  /** XP into the current level, robust to retuning the curve. */
  xpInLevel: number;
  ep: number;
  hp: number;
  status: MajorStatusId | null;
  /** Points 0..100 per type (C8). */
  expertise: ExpertisePoints;
  /** Owned talent nodes; owned = active (C25). */
  talents: TalentId[];
  library: LibraryEntry[];
  /** Moves ready to learn (evolution never teaches automatically). */
  ready: MoveId[];
  combos: PlayerCombo[];
  loadout: Loadout;
  capture: CaptureRecord;
  history: History;
  heldItem?: ItemId;
}

/** The region a Kindrel belongs to for hall eligibility. */
export function captureRegion(k: Pick<Kindrel, 'capture'>): RegionId {
  return k.capture.regionId;
}

/** C4: derives the battle copy (stats, fractions, equipped moves, active talents). */
export type ToBattleKindrel = (k: Kindrel, db: ContentDb) => BattleKindrel;

/**
 * Renamed at freeze: 6 moves for an NPC form at a level, by kit tier. The engine binds it to
 * a `ContentDb` (e.g. `makeLevelMoveset(db)`), so the signature carries no database.
 */
export type LevelMoveset = (formId: FormId, level: number, kitTier: KitTier) => MoveId[];

/** Renamed at freeze: fills NPC expertise points against the given types (cap 100). */
export type SeedNpcExpertise = (k: Kindrel, types: readonly TypeId[], points: number) => Kindrel;
