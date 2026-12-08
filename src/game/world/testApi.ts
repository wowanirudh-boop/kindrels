/**
 * A read-only window hook for the browser tests (tests/e2e/world): the player's state, the
 * step and transition logs, and recent frame times. Installed only by the world scene.
 */
import type { AreaChangeEvent, StepStartEvent } from './sim/worldSim';

export interface WorldTestApi {
  state(): Record<string, unknown>;
  steps(): readonly StepStartEvent[];
  changes(): readonly AreaChangeEvent[];
  /** Frame times (ms) of the most recent frames. */
  frameMs(): readonly number[];
  /** Main-thread work per frame (ms): update and render calls, without the GPU's share. */
  cpuMs(): readonly number[];
  /** The facing an NPC is drawn with (track C1), or undefined when it is not on screen. */
  npcFacing(id: string): string | undefined;
  /** Where an NPC of the current area stands now (track C1). */
  npcPosition(id: string): { x: number; y: number } | undefined;
  /** Emotes shown over NPCs, oldest first (track FIX1). */
  emotes(): readonly { id: string; emote: string; at: number }[];
  /** Camera pans a script ran, oldest first (track STORY2): the target, or `reset`. */
  pans(): readonly { to: string; at: number }[];
}

interface WorldSceneLike {
  state(): Record<string, unknown>;
  readonly steps: StepStartEvent[];
  readonly changes: AreaChangeEvent[];
  readonly frameMs: number[];
  readonly cpuMs: number[];
  npcFacing(id: string): string | undefined;
  npcPosition(id: string): { x: number; y: number } | undefined;
  readonly emotes: { id: string; emote: string; at: number }[];
  readonly pans: { to: string; at: number }[];
}

declare global {
  interface Window {
    __kindrelsWorld?: WorldTestApi;
  }
}

export function installWorldTestApi(scene: WorldSceneLike): void {
  if (typeof window === 'undefined') return;
  window.__kindrelsWorld = {
    state: () => scene.state(),
    steps: () => [...scene.steps],
    changes: () => [...scene.changes],
    frameMs: () => [...scene.frameMs],
    cpuMs: () => [...scene.cpuMs],
    npcFacing: (id) => scene.npcFacing(id),
    npcPosition: (id) => scene.npcPosition(id),
    emotes: () => [...scene.emotes],
    pans: () => [...scene.pans],
  };
}
