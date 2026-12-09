/**
 * A built NPC team (trainers-competition draft §3.1, §4). Built when its battle is built and
 * never stored. Kept apart from `trainer.ts` because `kindrel.ts` imports `KitTier` from
 * there, and a `Kindrel` import back would close a cycle.
 */
import type { BattleFormat } from './battle';
import type { CallId, ClassId, ItemId, TrainerId, TypeId } from './ids';
import type { Kindrel } from './kindrel';
import type { AiTier, KitTier } from './trainer';

export interface NpcTeam {
  trainerId: TrainerId;
  format: BattleFormat;
  aiTier: AiTier;
  kitTier: KitTier;
  /** The mechanical class, from the kit tier that unlocks class perks. */
  classId?: ClassId;
  callIds: CallId[];
  /** Start CP added in battle (`SideSetup.cpBonus`); a Master planned trainer's extra Call. */
  cpBonus?: number;
  items: Partial<Record<ItemId, number>>;
  /** Expertise points seeded on every member, and the types they were seeded against. */
  expertisePoints: number;
  threats: TypeId[];
  kindrels: Kindrel[];
}
