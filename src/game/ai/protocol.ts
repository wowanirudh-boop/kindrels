/**
 * Messages between the game and the AI worker (track T15). Everything is plain JSON: the
 * worker rebuilds the catalog data from `CONTENT` itself, so only ids and views cross.
 */
import type {
  BattleEvent,
  ItemPolicy,
  ReplacementRequest,
  SideView,
  TurnCommand,
  TurnRequest,
} from '../../contracts/battle';
import type { ItemId } from '../../contracts/ids';
import type { AiTier, TrainerPlan } from '../../contracts/trainer';
import type { PlayerTendencies } from '../../engine/ai';

/** What the worker needs to build an agent (no functions, no Maps). */
export interface AiSpec {
  tier: AiTier;
  /** An archetype id (`TrainerDef.aiProfile`). */
  profile?: string;
  /** The trainer's game plan (`TrainerDef.plan`; plain data). */
  plan?: TrainerPlan;
  /** The agent's own stream seed (required: the worker has no engine stream). */
  seed: number;
  bag?: Partial<Record<ItemId, number>>;
  itemPolicy?: ItemPolicy;
  tendencies?: PlayerTendencies;
}

export type ToWorker =
  | { type: 'create'; agent: number; spec: AiSpec }
  | { type: 'turn'; agent: number; call: number; view: SideView; req: TurnRequest }
  | { type: 'replace'; agent: number; call: number; view: SideView; req: ReplacementRequest }
  | { type: 'observe'; agent: number; events: readonly BattleEvent[] }
  | { type: 'dispose'; agent: number };

export type FromWorker =
  | { type: 'turn'; call: number; cmd: TurnCommand }
  | { type: 'replace'; call: number; picks: number[] }
  | { type: 'error'; call: number; message: string };
