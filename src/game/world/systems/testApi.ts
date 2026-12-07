/**
 * A read-only window hook for the world-systems browser tests (tests/e2e/world): the battle
 * requests the launcher received, the encounters rolled and the systems' state. Installed
 * only by the fixture systems (`?scene=world-fixture&systems=<seed>`).
 */
import type { BattleRequest } from '../../../contracts/battle';
import type { WorldSystems, WorldSystemsSnapshot } from './WorldSystems';

export interface WorldSystemsTestApi {
  battleRequests(): readonly BattleRequest[];
  snapshot(): WorldSystemsSnapshot;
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
  };
}
