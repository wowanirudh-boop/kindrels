/**
 * Shapes for the Terrace Highlands trainer data (track T24) that the contracts do not hold:
 * where a trainer stands, which battles group several faction trainers, and which named
 * trainers return for the championship. Plain data; the game and the tests read it directly.
 * Contract proposals for these shapes are in the track's pull request.
 */
import type { Direction } from '../../../../src/contracts/area';
import type { AreaId, CallId, FactionId, HallId, TrainerId } from '../../../../src/contracts/ids';
import type { TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';

/** Where a trainer stands in the world: an NPC object the game lays over the compiled area. */
export interface TrainerPlacement {
  trainerId: TrainerId;
  areaId: AreaId;
  x: number;
  y: number;
  facing: Direction;
}

/**
 * The faction battle shapes of design document §17 (trainers-competition draft §3.6):
 * one trainer; several back to back without recovery; two trainers at once in doubles;
 * an objective where an ally must stay standing; a boss with several Kindrels out; the player
 * and a rival together against the faction.
 */
export const FACTION_BATTLE_SHAPES = [
  'single',
  'endurance',
  'twoVsOne',
  'guard',
  'boss',
  'coopRival',
] as const;
export type FactionBattleShape = (typeof FACTION_BATTLE_SHAPES)[number];

/** A faction battle: data only; the scenes around it are the story tracks'. */
export interface FactionBattleDef {
  id: string;
  factionId: FactionId;
  areaId: AreaId;
  shape: FactionBattleShape;
  /** In battle order; `twoVsOne` lists both trainers fought at once. */
  trainerIds: TrainerId[];
  /** Story position (per mille) of the battle; every trainer in it shares it. */
  storyPos: number;
  note: string;
}

/**
 * A faction doctrine, the same shape as `FactionDoctrine` in `src/engine/halls` (content may
 * import only the contracts, so it is repeated here; the tests pass it to the engine).
 */
export interface DoctrineData {
  stageBias: number;
  preferredFormats: ('singles' | 'doubles')[];
  profileBias?: string;
  signatureCall?: CallId;
}

/** A named trainer who returns as a championship entrant (draft §3.8), with an optional tier. */
export interface ReturningEntrant {
  trainerId: TrainerId;
  tier?: 'D' | 'C' | 'B' | 'A' | 'S';
}

/** One hall: its master, its junior trainers and the hall's place in the region's story. */
export interface HallTrainers {
  hallId: HallId;
  master: TrainerDef;
  juniors: TrainerDef[];
}

/**
 * Team shorthand: family ids, ace first. A `name@form` entry pins that form; a `~-60` suffix
 * adds a level offset in per mille of the band (track T25c).
 */
export function team(...ids: string[]): { members: TeamMemberTemplate[] } {
  return {
    members: ids.map((id) => {
      const [body = '', off] = id.split('~');
      const [familyId, form] = body.split('@');
      return {
        familyId: familyId as TeamMemberTemplate['familyId'],
        ...(form ? { formOverride: form as NonNullable<TeamMemberTemplate['formOverride']> } : {}),
        ...(off ? { offset: Number(off) } : {}),
      };
    }),
  };
}
