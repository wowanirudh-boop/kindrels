/**
 * The `EventRuntime` port (world-regions draft §3.8, the MVP pattern): what a script asks of
 * the game. The interpreter keeps flags, variables, quests and event counters itself; every
 * thing the player sees or that touches another area's state goes through this port. Tests
 * pass a fake; the overworld passes the scene's adapter.
 */

import type { RelLevel } from '../../contracts/bands';
import type { BattleFormat, BattleKind } from '../../contracts/battle';
import type { Direction } from '../world/format';

export type BattleOutcome = 'won' | 'lost';
export type WildOutcome = 'won' | 'lost' | 'caught' | 'fled';

export interface EventRuntime {
  /** One dialogue box; resolves when the player has read it. */
  say(speaker: string | undefined, lines: readonly string[]): Promise<void>;
  /** A choice; resolves with the chosen index. */
  choose(speaker: string | undefined, lines: readonly string[], options: readonly string[]): Promise<number>;
  /**
   * A trainer battle. `preset` names a rules variant (a set piece's survive or guard objective;
   * default: the kind's preset); `allyTrainerId` puts a partner beside the player (doubles).
   */
  battle(req: {
    trainerId: string;
    kind: BattleKind;
    format: BattleFormat;
    preset?: string;
    allyTrainerId?: string;
  }): Promise<BattleOutcome>;
  wildBattle(req: { formId: string; level?: number; relLevel?: RelLevel }): Promise<WildOutcome>;
  give(itemId: string, count: number): Promise<void> | void;
  /** Takes items; false (and nothing taken) when the player has too few. */
  take(itemId: string, count: number): Promise<boolean> | boolean;
  moveActor(actor: string, path: readonly Direction[]): Promise<void>;
  face(actor: string, dir: Direction): Promise<void> | void;
  camera(c: { actor?: string; x?: number; y?: number; reset?: boolean; ms: number }): Promise<void>;
  fade(to: 'out' | 'in', ms: number): Promise<void>;
  wait(ms: number): Promise<void>;
  emote(actor: string, emote: string): Promise<void>;
  music(track: string | null): void;
  sfx(id: string): void;
  warp(to: { areaId: string; x: number; y: number; facing?: Direction }): Promise<void>;
  setRespawn(areaId: string): void;
  heal(): Promise<void>;
  shop(shopId: string): Promise<void>;
  cutscene(id: string): Promise<void>;
  /** Told of every emitted event (after the interpreter has counted it). */
  emit?(event: string, data: unknown): void;
}
