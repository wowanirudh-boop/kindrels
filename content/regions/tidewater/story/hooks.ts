/**
 * Where Tidewater's scenes play in the world: each scene is bound to one of the named, empty
 * story hooks the region tracks leave in `world/scripts.ts` (`TIDEWATER_HOOKS`, listed in
 * content/regions/tidewater/NOTES.md). A hook fires when the player enters its area or tile
 * rectangle; the scene plays there once its gate holds. Also the region's story gate, its
 * objective line ("Next:") and the objectives' English text.
 */
import { type AreaId, areaId } from '../../../../src/contracts/ids';
import type { ObjectiveDef, RegionStoryDef } from '../../../../src/contracts/story';
import { TW } from './spine';

/** The hook ids this story uses (names from the region track's `TIDEWATER_HOOKS`). */
export const TIDEWATER_HOOK_IDS = [
  'tidewater-arrive-cradlewater',
  'tidewater-arrive-upriver-mill',
  'tidewater-arrive-saltreach',
  'tidewater-arrive-delta-crown',
  'tidewater-site-market-guild',
  'tidewater-site-order-cell',
  'tidewater-site-catacomb-flood',
  'tidewater-clue-mosaic',
  'tidewater-site-sluice',
  'tidewater-venue-arena',
] as const;
export type TidewaterHookId = (typeof TIDEWATER_HOOK_IDS)[number];

/** Scene id → the hook it plays at. Several scenes may share a hook; they play in data order. */
export const TIDEWATER_SCENE_HOOKS: Readonly<Record<string, TidewaterHookId>> = {
  'tidewater-arrival': 'tidewater-arrive-cradlewater',
  'tidewater-guild': 'tidewater-site-market-guild',
  'tidewater-order-cell': 'tidewater-site-order-cell',
  'tidewater-catacomb-flood': 'tidewater-site-catacomb-flood',
  'tidewater-mosaic': 'tidewater-clue-mosaic',
  'tidewater-confrontation': 'tidewater-site-sluice',
  'tidewater-resolution': 'tidewater-site-sluice',
  'tidewater-championship': 'tidewater-venue-arena',
  'tidewater-handoff': 'tidewater-venue-arena',
  'tidewater-upriver-mill': 'tidewater-arrive-upriver-mill',
  'tidewater-saltreach': 'tidewater-arrive-saltreach',
  'tidewater-delta-crown': 'tidewater-arrive-delta-crown',
};

/** Tidewater's core story is done, championship included (the travel desk reads this). */
export const TIDEWATER_STORY_GATE: RegionStoryDef = {
  regionId: 'tidewater',
  coreDone: `${TW.storyDone} && ${TW.championship}`,
};

/**
 * The flags the world's region completion needs besides the championship
 * (`WorldSystemsOptions.coreFlags`).
 */
export const TIDEWATER_CORE_FLAGS: readonly string[] = [TW.storyDone];

const at = (id: string): AreaId => areaId(id);

/** The "Next:" line in Tidewater, first match wins. */
export const TIDEWATER_OBJECTIVES: readonly ObjectiveDef[] = [
  {
    id: 'tidewater-arrive',
    scope: 'tidewater',
    when: 'true',
    done: TW.arrived,
    text: 'objective.tidewater.arrive',
    at: at('cradlewater'),
  },
  {
    id: 'tidewater-guild',
    scope: 'tidewater',
    when: TW.arrived,
    done: TW.guildMet,
    text: 'objective.tidewater.guild',
    at: at('lantern-market'),
  },
  {
    id: 'tidewater-cellars',
    scope: 'tidewater',
    when: TW.guildMet,
    done: TW.orderMet,
    text: 'objective.tidewater.cellars',
    at: at('customs-cellars'),
  },
  {
    id: 'tidewater-catacombs',
    scope: 'tidewater',
    when: TW.orderMet,
    done: TW.rescueDone,
    text: 'objective.tidewater.catacombs',
    at: at('drowned-catacombs'),
  },
  {
    id: 'tidewater-mosaic',
    scope: 'tidewater',
    when: TW.rescueDone,
    done: TW.clue,
    text: 'objective.tidewater.mosaic',
    at: at('drowned-catacombs'),
  },
  {
    id: 'tidewater-sluice',
    scope: 'tidewater',
    when: TW.clue,
    done: TW.storyDone,
    text: 'objective.tidewater.sluice',
    at: at('eveningtide-flats'),
  },
  {
    id: 'tidewater-championship',
    scope: 'tidewater',
    when: TW.storyDone,
    done: TW.championship,
    text: 'objective.tidewater.championship',
    at: at('delta-crown-arena'),
  },
  {
    id: 'tidewater-handoff',
    scope: 'tidewater',
    when: TW.championship,
    done: TW.handoffDone,
    text: 'objective.tidewater.handoff',
    at: at('delta-crown-arena'),
  },
];

/** English text for the objective keys, for the strings table (ui-ux owns the table). */
export const TIDEWATER_OBJECTIVE_TEXT: Readonly<Record<string, string>> = {
  'objective.tidewater.arrive': 'Meet Wren Alder at the Cradlewater gate.',
  'objective.tidewater.guild': 'Get a skiff in Stiltmoor, then find Guildmistress Marsh at Lantern Market.',
  'objective.tidewater.cellars': 'Check the cellars under the old customs house on Eveningtide Flats.',
  'objective.tidewater.catacombs': 'Get everyone out of the flooded catacombs (stair in north Stiltmoor).',
  'objective.tidewater.mosaic': 'Look at the far wall of the catacombs, where the water went down.',
  'objective.tidewater.sluice': 'Meet Teague at the sluice on Eveningtide Flats.',
  'objective.tidewater.championship': 'Enter the championship at the Delta Crown arena.',
  'objective.tidewater.handoff': 'Say your goodbyes at the Delta Crown arena.',
};
