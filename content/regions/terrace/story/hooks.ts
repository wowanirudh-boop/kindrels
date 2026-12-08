/**
 * Where Terrace's scenes play in the world: each scene is bound to one of the named, empty story
 * hooks the region track leaves in `world/scripts.ts` (`TERRACE_HOOKS`). A hook fires when the
 * player enters its area or interacts with its object; the scene plays there once its gate
 * holds. Also the region's story gate, its objective line ("Next:") and the objectives' English
 * text.
 */
import { type AreaId, areaId } from '../../../../src/contracts/ids';
import type { ObjectiveDef, RegionStoryDef } from '../../../../src/contracts/story';
import { TR } from './spine';

/** The hook ids this story uses (names from the region track's `TERRACE_HOOKS`). */
export const TERRACE_HOOK_IDS = [
  'terrace-arrive-stepvale',
  'terrace-arrive-mistcloister',
  'terrace-arrive-ropehang',
  'terrace-arrive-saltstair',
  'terrace-arrive-mirrormere',
  'terrace-site-elder-grove',
  'terrace-site-extraction',
  'terrace-site-ropehang-bridge',
  'terrace-clue-site',
  'terrace-venue-enter',
] as const;
export type TerraceHookId = (typeof TERRACE_HOOK_IDS)[number];

/** Scene id → the hook it plays at. Several scenes may share a hook; they play in data order. */
export const TERRACE_SCENE_HOOKS: Readonly<Record<string, TerraceHookId>> = {
  'terrace-arrival': 'terrace-arrive-stepvale',
  'terrace-keepers': 'terrace-site-elder-grove',
  'terrace-continuum': 'terrace-site-extraction',
  'terrace-ice-dam': 'terrace-site-ropehang-bridge',
  'terrace-elder-crystal': 'terrace-clue-site',
  'terrace-acolyte': 'terrace-site-extraction',
  'terrace-confrontation': 'terrace-site-extraction',
  'terrace-resolution': 'terrace-site-extraction',
  'terrace-championship': 'terrace-venue-enter',
  'terrace-handoff': 'terrace-venue-enter',
  'terrace-mistcloister': 'terrace-arrive-mistcloister',
  'terrace-ropehang': 'terrace-arrive-ropehang',
  'terrace-saltstair': 'terrace-arrive-saltstair',
  'terrace-mirrormere': 'terrace-arrive-mirrormere',
};

/** Terrace's core story is done, championship included (the travel desk reads this). */
export const TERRACE_STORY_GATE: RegionStoryDef = {
  regionId: 'terrace',
  coreDone: `${TR.storyDone} && ${TR.championship}`,
};

/**
 * The flags the world's region completion needs besides the championship
 * (`WorldSystemsOptions.coreFlags`).
 */
export const TERRACE_CORE_FLAGS: readonly string[] = [TR.storyDone];

const at = (id: string): AreaId => areaId(id);

/** The "Next:" line in Terrace, first match wins. */
export const TERRACE_OBJECTIVES: readonly ObjectiveDef[] = [
  {
    id: 'terrace-arrive',
    scope: 'terrace',
    when: 'true',
    done: TR.arrived,
    text: 'objective.terrace.arrive',
    at: at('stepvale'),
  },
  {
    id: 'terrace-keepers',
    scope: 'terrace',
    when: TR.arrived,
    done: TR.keepersMet,
    text: 'objective.terrace.keepers',
    at: at('mistcloister'),
  },
  {
    id: 'terrace-caves',
    scope: 'terrace',
    when: TR.keepersMet,
    done: TR.continuumMet,
    text: 'objective.terrace.caves',
    at: at('ice-caves'),
  },
  {
    id: 'terrace-evacuate',
    scope: 'terrace',
    when: TR.continuumMet,
    done: TR.evacuated,
    text: 'objective.terrace.evacuate',
    at: at('ropehang'),
  },
  {
    id: 'terrace-elder',
    scope: 'terrace',
    when: TR.evacuated,
    done: TR.clue,
    text: 'objective.terrace.elder',
    at: at('monastery-cellars'),
  },
  {
    id: 'terrace-rig',
    scope: 'terrace',
    when: TR.clue,
    done: TR.storyDone,
    text: 'objective.terrace.rig',
    at: at('ice-caves'),
  },
  {
    id: 'terrace-championship',
    scope: 'terrace',
    when: TR.storyDone,
    done: TR.championship,
    text: 'objective.terrace.championship',
    at: at('mirrormere-court'),
  },
  {
    id: 'terrace-handoff',
    scope: 'terrace',
    when: TR.championship,
    done: TR.handoffDone,
    text: 'objective.terrace.handoff',
    at: at('mirrormere-court'),
  },
];

/** English text for the objective keys, for the strings table (ui-ux owns the table). */
export const TERRACE_OBJECTIVE_TEXT: Readonly<Record<string, string>> = {
  'objective.terrace.arrive': 'Head east from Barleygate to Stepvale.',
  'objective.terrace.keepers': 'Get a grapple line, then visit the keepers in Mistcloister.',
  'objective.terrace.caves': 'Take a lantern and visit the ice caves, past the icefall pass.',
  'objective.terrace.evacuate': 'Go to the Ropehang bridge and help clear the gorge.',
  'objective.terrace.elder': 'Follow Keeper Varrow down to the monastery cellars.',
  'objective.terrace.rig': 'Stop the rig in the ice caves.',
  'objective.terrace.championship': 'Enter the championship at the Mirrormere court.',
  'objective.terrace.handoff': 'Say your goodbyes at the Mirrormere court.',
};
