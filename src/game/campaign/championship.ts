/**
 * The regional championship in the game (track I6). STUB: filled in by the championship work.
 */
import type { CampaignDeps } from './play';

/** Extra triggers (the registrar at each venue). */
export function championshipTriggers(): { id: string }[] {
  return [];
}

/** Extra NPC objects by area (the registrar). */
export function championshipPlacements(): Map<
  string,
  { kind: 'npc'; id: string; x: number; y: number; facing: 'up' | 'down' | 'left' | 'right' }[]
> {
  return new Map();
}

/** Registers the championship's commands. */
export function registerChampionship(_d: CampaignDeps): void {}
