/**
 * First Wilds script hooks (track R8): named and empty. The story bible (track T12b) fills
 * them; nothing here writes dialogue. Each hook is an `enterArea` trigger with no script, so
 * the story track can drop its commands in without touching the maps. The list is also in
 * `NOTES.md`.
 *
 * Content may import only contracts, so the trigger shape mirrors the script engine's
 * `TriggerDef` for `enterArea` triggers.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';

export interface EnterAreaHook {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId | 'hub';
  /** What the story track puts here. */
  purpose: string;
  script: readonly EventCmd[];
}

const hook = (id: string, areaId: string, purpose: string): EnterAreaHook => ({
  id: `first-wilds-${id}`,
  on: 'enterArea',
  areaId,
  region: 'first-wilds',
  purpose,
  script: [],
});

export const FIRST_WILDS_HOOKS: readonly EnterAreaHook[] = [
  hook('arrive-emberroot', 'emberroot', 'region arrival: the first view of the continent'),
  hook('arrive-stonecircle', 'stonecircle', 'town arrival: the crossroads'),
  hook('arrive-mirror-lake', 'mirror-lake', 'town arrival: the glacier-lake town'),
  hook('arrive-reedmouth', 'reedmouth', 'town arrival: the estuary town'),
  hook('arrive-rootgather', 'rootgather', 'town arrival: the forest village'),
  hook('site-first-nest', 'first-nest', 'faction location: the nest the global factions fight over'),
  hook('site-origin-tree', 'origin-tree', 'faction location: the full reveal of the global factions'),
  hook('clue-fossil-cliffs', 'fossil-cliffs', 'the clue site: what the fossils say about the first Kindrels'),
  hook('venue-world-arena', 'world-arena', 'the championship venue: arrival at the global championship'),
];
