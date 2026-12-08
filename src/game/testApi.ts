/**
 * Test-only hook for the browser checks (architecture-tooling A5). Enabled by the URL flag
 * `?test=1`; it never exists in normal play. Browser tests read scene and input state through
 * `window.__kindrels` instead of reaching into the game's internals.
 */
import type Phaser from 'phaser';
import type { InputAction } from '../contracts/input';
import { type AudioState, getAudio } from '../platform/audio';
import { getInput } from '../platform/input';
import { setBurstClock } from './ui/kit/burst';

export interface TestApi {
  /** Keys of the scenes that are currently running. */
  scenes(): string[];
  /** Restarts a running scene (default: the first running one); resolves its key. */
  restartScene(key?: string): string | undefined;
  /** Whether an input action is held right now. */
  held(action: InputAction): boolean;
  audioState(): AudioState;
  /** Frames rendered so far; tests wait on it to know the game is drawing. */
  frames(): number;
  /**
   * The Confirm burst guard's clock (src/game/ui/kit/burst.ts, FIX3b): `manual()` freezes it at
   * the real time now, `advance(ms)` moves it on, `real()` gives the real clock back.
   */
  burstClock: { manual(): void; advance(ms: number): void; real(): void };
}

declare global {
  interface Window {
    __kindrels?: TestApi;
  }
}

export const TEST_FLAG = 'test';

export function testApiEnabled(search: string): boolean {
  return new URLSearchParams(search).has(TEST_FLAG);
}

let manualAdvance: (ms: number) => void = () => undefined;

export function installTestApi(game: Phaser.Game): TestApi {
  const running = () => game.scene.getScenes(true).map((s) => s.scene.key);
  const api: TestApi = {
    scenes: running,
    restartScene(key) {
      const target = key ?? running()[0];
      if (target) game.scene.getScene(target)?.scene.restart();
      return target;
    },
    held: (a) => getInput().held(a),
    audioState: () => getAudio().state,
    frames: () => game.loop.frame,
    burstClock: {
      manual() {
        let t = performance.now();
        manualAdvance = (ms) => {
          t += ms;
        };
        setBurstClock(() => t);
      },
      advance: (ms) => manualAdvance(ms),
      real() {
        manualAdvance = () => undefined;
        setBurstClock(null);
      },
    },
  };
  window.__kindrels = api;
  return api;
}
