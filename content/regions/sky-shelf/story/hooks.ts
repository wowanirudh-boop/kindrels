/**
 * Where Sky Shelf's scenes play in the world: each scene is bound to one of the named, empty
 * story hooks the region track left in `world/scripts.ts` (`SKY_SHELF_HOOKS`, listed in
 * content/regions/sky-shelf/NOTES.md). A hook fires when the player enters its area or talks to
 * its target; the scene plays there once its gate holds. Also the region's story gate, its
 * objective line ("Next:") and the objectives' English text.
 */
import { type AreaId, areaId } from '../../../../src/contracts/ids';
import type { ObjectiveDef, RegionStoryDef } from '../../../../src/contracts/story';
import { SKY, SKY_SHELF_OPEN } from './spine';

/** The hook ids this story uses (names from the region track's `SKY_SHELF_HOOKS`). */
export const SKY_SHELF_HOOK_IDS = [
  'arrive-anchorrest',
  'arrive-driftmere',
  'arrive-lattice',
  'arrive-undershore',
  'arrive-halo-spire',
  'lab-entry',
  'lab-core',
  'clue-site',
  'championship-venue',
] as const;
export type SkyShelfHookId = (typeof SKY_SHELF_HOOK_IDS)[number];

/** Scene id → the hook it plays at. Several scenes may share a hook; they play in data order. */
export const SKY_SHELF_SCENE_HOOKS: Readonly<Record<string, SkyShelfHookId>> = {
  'sky-shelf-arrival': 'arrive-anchorrest',
  'sky-shelf-academy': 'arrive-driftmere',
  'sky-shelf-lattice': 'arrive-lattice',
  'sky-shelf-lab': 'lab-entry',
  'sky-shelf-lab-core': 'lab-core',
  'sky-shelf-falls': 'clue-site',
  'sky-shelf-root-door': 'arrive-undershore',
  'sky-shelf-confrontation': 'arrive-halo-spire',
  'sky-shelf-resolution': 'arrive-halo-spire',
  'sky-shelf-championship': 'championship-venue',
  'sky-shelf-handoff': 'championship-venue',
};

/** Sky Shelf's core story is done, championship included (the travel desk reads this). */
export const SKY_SHELF_STORY_GATE: RegionStoryDef = {
  regionId: 'sky-shelf',
  coreDone: `${SKY.storyDone} && ${SKY.championship}`,
};

/**
 * The flags the world's region completion needs besides the championship
 * (`WorldSystemsOptions.coreFlags`). The ledger is set in the same scene as the story flag; it is
 * listed so the region cannot complete without the handoff that opens Iron Capital.
 */
export const SKY_SHELF_CORE_FLAGS: readonly string[] = [SKY.storyDone, SKY.ledger];

/** The chapter this region plays (chapter 6, "The Lift"), and the scene that opens it. */
export const SKY_SHELF_CHAPTER = { chapter: 6, sceneIds: ['sky-shelf-arrival'] } as const;

const at = (id: string): AreaId => areaId(id);

/** The "Next:" line in Sky Shelf, first match wins. */
export const SKY_SHELF_OBJECTIVES: readonly ObjectiveDef[] = [
  {
    id: 'sky-shelf-arrive',
    scope: 'sky-shelf',
    when: SKY_SHELF_OPEN,
    done: SKY.arrived,
    text: 'objective.sky-shelf.arrive',
    at: at('anchorrest'),
  },
  {
    id: 'sky-shelf-academy',
    scope: 'sky-shelf',
    when: SKY.arrived,
    done: SKY.academyMet,
    text: 'objective.sky-shelf.academy',
    at: at('driftmere'),
  },
  {
    id: 'sky-shelf-lattice',
    scope: 'sky-shelf',
    when: SKY.academyMet,
    done: SKY.latticeMet,
    text: 'objective.sky-shelf.lattice',
    at: at('lattice'),
  },
  {
    id: 'sky-shelf-lab',
    scope: 'sky-shelf',
    when: SKY.latticeMet,
    done: SKY.labCoreSeen,
    text: 'objective.sky-shelf.lab',
    at: at('lattice-works'),
  },
  {
    id: 'sky-shelf-marker',
    scope: 'sky-shelf',
    when: SKY.labCoreSeen,
    done: SKY.markerRead,
    text: 'objective.sky-shelf.marker',
    at: at('gravity-falls'),
  },
  {
    id: 'sky-shelf-rigs',
    scope: 'sky-shelf',
    when: SKY.markerRead,
    done: SKY.rigsStopped,
    text: 'objective.sky-shelf.rigs',
    at: at('undershore'),
  },
  {
    id: 'sky-shelf-spire',
    scope: 'sky-shelf',
    when: SKY.rigsStopped,
    done: SKY.storyDone,
    text: 'objective.sky-shelf.spire',
    at: at('halo-spire'),
  },
  {
    id: 'sky-shelf-championship',
    scope: 'sky-shelf',
    when: SKY.storyDone,
    done: SKY.championship,
    text: 'objective.sky-shelf.championship',
    at: at('halo-spire'),
  },
  {
    id: 'sky-shelf-handoff',
    scope: 'sky-shelf',
    when: SKY.championship,
    done: SKY.handoffDone,
    text: 'objective.sky-shelf.handoff',
    at: at('halo-spire'),
  },
];

/** English text for the objective keys, for the strings table (ui-ux owns the table). */
export const SKY_SHELF_OBJECTIVE_TEXT: Readonly<Record<string, string>> = {
  'objective.sky-shelf.arrive': 'Meet the Lift Wardens in Anchorrest.',
  'objective.sky-shelf.academy': 'Take the gondola to Driftmere.',
  'objective.sky-shelf.lattice': 'See what the academy does in Lattice.',
  'objective.sky-shelf.lab': 'Get inside the Lattice Works.',
  'objective.sky-shelf.marker': 'Read the Wardens’ marker stone by the gravity falls.',
  'objective.sky-shelf.rigs': 'Stop the ore carts at the Undershore root door.',
  'objective.sky-shelf.spire': 'Face Dr Strand at Halo Spire.',
  'objective.sky-shelf.championship': 'Enter the championship at Halo Spire.',
  'objective.sky-shelf.handoff': 'Say your goodbyes at Halo Spire.',
};
