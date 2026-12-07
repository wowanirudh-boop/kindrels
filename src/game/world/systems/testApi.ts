/**
 * A read-only window hook for the world-systems browser tests (tests/e2e/world): the battle
 * requests the launcher received, the encounters rolled and the systems' state. Installed
 * only by the fixture systems (`?scene=world-fixture&systems=<seed>`).
 */
import type { BattleRequest } from '../../../contracts/battle';
import type { EventCmd } from '../../../contracts/story';
import type { WorldSystems, WorldSystemsSnapshot } from './WorldSystems';

export interface WorldSystemsTestApi {
  battleRequests(): readonly BattleRequest[];
  snapshot(): WorldSystemsSnapshot;
  /** Runs a script through the systems' script engine (track C1: walking NPCs). */
  runScript(cmds: readonly EventCmd[]): Promise<string>;
}

declare global {
  interface Window {
    __kindrelsWorldSystems?: WorldSystemsTestApi;
  }
}

export function installWorldSystemsTestApi(systems: WorldSystems, requests: readonly BattleRequest[]): void {
  if (typeof window === 'undefined') return;
  window.__kindrelsWorldSystems = {
    battleRequests: () => structuredClone([...requests]),
    snapshot: () => systems.snapshot(),
    runScript: (cmds) => systems.scripts.run(cmds, { region: 'hub', source: 'test' }),
  };
}
