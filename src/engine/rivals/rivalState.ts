/**
 * Persistent rivals (trainers-competition draft §3.9, track TC7; owner answer M3b: five
 * rivals). Each rival keeps a real roster with capture regions, levels and accumulated
 * expertise, a career score and a record. Identities (names, histories) are the story's; the
 * engine takes them as `RivalDef`s.
 */
import type { ExpertisePoints } from '../../contracts/expertise';
import type { FamilyId, RegionId, RivalId, TalentId, TrainerId } from '../../contracts/ids';

/** Owner answer M3b. */
export const RIVAL_COUNT = 5;
/** A rival's roster never grows past this. */
export const RIVAL_TEAM_MAX = 8;
/** Career score bounds, in tenths (0–10 points). */
export const CAREER_MAX_TENTHS = 100;

/** A rival as the story defines it. */
export interface RivalDef {
  id: RivalId;
  trainerId: TrainerId;
  name: string;
  aiProfile: string;
  /** The rival's own order of regions. */
  regionOrder: RegionId[];
  /** Families of the rival's first Kindrels, caught in the first region of its order. */
  startFamilies: FamilyId[];
  /** Starting career score, in tenths. */
  startCareerTenths: number;
}

export interface RivalMember {
  /** A Kindrel uid, stable for the rival's whole career. */
  uid: string;
  familyId: FamilyId;
  captureRegion: RegionId;
  level: number;
  /** Real accumulated expertise (contract points, 0–100 per type). */
  expertise: ExpertisePoints;
  talents: TalentId[];
}

export interface RivalRecord {
  titles: (RegionId | 'world')[];
  /** Championship finishes (bracket finish rank, lower is better). */
  finishes: { regionId: RegionId | 'world'; rank: number }[];
  vsPlayer: { won: number; lost: number };
}

export interface RivalState {
  id: RivalId;
  trainerId: TrainerId;
  name: string;
  aiProfile: string;
  regionOrder: RegionId[];
  /** Career score in tenths, 0..100. */
  careerTenths: number;
  members: RivalMember[];
  record: RivalRecord;
  /** Keys of the milestones already applied, so each applies once. */
  milestones: string[];
}

/** The `rivals` save slice. */
export interface RivalsState {
  rivals: RivalState[];
}

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}
const isInt = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;
const isStrs = (v: unknown) => Array.isArray(v) && v.every((s) => typeof s === 'string');

export function isRivalMember(x: unknown): x is RivalMember {
  return (
    isObj(x) &&
    typeof x.uid === 'string' &&
    typeof x.familyId === 'string' &&
    typeof x.captureRegion === 'string' &&
    isInt(x.level) &&
    (x.level as number) >= 1 &&
    isObj(x.expertise) &&
    Object.values(x.expertise).every((p) => typeof p === 'number' && p >= 0 && p <= 100) &&
    isStrs(x.talents)
  );
}

export function isRivalState(x: unknown): x is RivalState {
  if (!isObj(x)) return false;
  const r = x.record;
  return (
    typeof x.id === 'string' &&
    typeof x.trainerId === 'string' &&
    typeof x.name === 'string' &&
    typeof x.aiProfile === 'string' &&
    isStrs(x.regionOrder) &&
    isInt(x.careerTenths) &&
    (x.careerTenths as number) <= CAREER_MAX_TENTHS &&
    Array.isArray(x.members) &&
    x.members.every(isRivalMember) &&
    isObj(r) &&
    isStrs(r.titles) &&
    Array.isArray(r.finishes) &&
    r.finishes.every((f) => isObj(f) && typeof f.regionId === 'string' && isInt(f.rank)) &&
    isObj(r.vsPlayer) &&
    isInt(r.vsPlayer.won) &&
    isInt(r.vsPlayer.lost) &&
    isStrs(x.milestones)
  );
}

export function isRivalsState(x: unknown): x is RivalsState {
  return isObj(x) && Array.isArray(x.rivals) && x.rivals.every(isRivalState);
}
