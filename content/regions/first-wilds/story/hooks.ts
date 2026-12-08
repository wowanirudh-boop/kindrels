/**
 * Where First Wilds' scenes play in the world: each scene is bound to one of the named, empty
 * story hooks the region track left in `world/scripts.ts` (`FIRST_WILDS_HOOKS`, listed in
 * content/regions/first-wilds/NOTES.md). Every First Wilds hook fires on entering its area;
 * the scene plays there once its gate holds. Also the region's story gate, its objective line
 * ("Next:") and the objectives' English text.
 */
import { type AreaId, areaId } from '../../../../src/contracts/ids';
import type { ObjectiveDef, RegionStoryDef } from '../../../../src/contracts/story';
import { FW } from './spine';

/** The hook ids this story uses (names from the region track's `FIRST_WILDS_HOOKS`). */
export const FIRST_WILDS_HOOK_IDS = [
  'first-wilds-arrive-emberroot',
  'first-wilds-arrive-stonecircle',
  'first-wilds-arrive-mirror-lake',
  'first-wilds-arrive-reedmouth',
  'first-wilds-arrive-rootgather',
  'first-wilds-site-first-nest',
  'first-wilds-site-origin-tree',
  'first-wilds-clue-fossil-cliffs',
  'first-wilds-venue-world-arena',
] as const;
export type FirstWildsHookId = (typeof FIRST_WILDS_HOOK_IDS)[number];

/** Scene id → the hook it plays at. Several scenes may share a hook; they play in data order. */
export const FIRST_WILDS_SCENE_HOOKS: Readonly<Record<string, FirstWildsHookId>> = {
  'first-wilds-arrival': 'first-wilds-arrive-emberroot',
  'first-wilds-first-nest': 'first-wilds-site-first-nest',
  'first-wilds-camp': 'first-wilds-arrive-stonecircle',
  'first-wilds-fossil-cliffs': 'first-wilds-clue-fossil-cliffs',
  'first-wilds-rootstock': 'first-wilds-site-origin-tree',
  'first-wilds-confrontation': 'first-wilds-site-origin-tree',
  'first-wilds-firstborn': 'first-wilds-site-origin-tree',
  'first-wilds-resolution': 'first-wilds-site-origin-tree',
  'first-wilds-championship': 'first-wilds-venue-world-arena',
  'first-wilds-handoff': 'first-wilds-venue-world-arena',
  'first-wilds-mirror-lake': 'first-wilds-arrive-mirror-lake',
  'first-wilds-reedmouth': 'first-wilds-arrive-reedmouth',
  'first-wilds-rootgather': 'first-wilds-arrive-rootgather',
};

/** First Wilds' core story is done, championship included (the travel desk reads this). */
export const FIRST_WILDS_STORY_GATE: RegionStoryDef = {
  regionId: 'first-wilds',
  coreDone: `${FW.storyDone} && ${FW.championship}`,
};

/**
 * The flags the world's region completion needs besides the championship
 * (`WorldSystemsOptions.coreFlags`).
 */
export const FIRST_WILDS_CORE_FLAGS: readonly string[] = [FW.storyDone];

const at = (id: string): AreaId => areaId(id);

/** The "Next:" line in First Wilds, first match wins. */
export const FIRST_WILDS_OBJECTIVES: readonly ObjectiveDef[] = [
  {
    id: 'first-wilds-arrive',
    scope: 'first-wilds',
    when: 'true',
    done: FW.arrived,
    text: 'objective.first-wilds.arrive',
    at: at('emberroot'),
  },
  {
    id: 'first-wilds-nest',
    scope: 'first-wilds',
    when: FW.arrived,
    done: FW.nestHeld,
    text: 'objective.first-wilds.nest',
    at: at('first-nest'),
  },
  {
    id: 'first-wilds-camp',
    scope: 'first-wilds',
    when: FW.nestHeld,
    done: FW.alliance,
    text: 'objective.first-wilds.camp',
    at: at('stonecircle'),
  },
  {
    id: 'first-wilds-fossils',
    scope: 'first-wilds',
    when: FW.alliance,
    done: FW.fossilsRead,
    text: 'objective.first-wilds.fossils',
    at: at('fossil-cliffs'),
  },
  {
    id: 'first-wilds-tree',
    scope: 'first-wilds',
    when: FW.fossilsRead,
    done: FW.storyDone,
    text: 'objective.first-wilds.tree',
    at: at('origin-tree'),
  },
  {
    id: 'first-wilds-championship',
    scope: 'first-wilds',
    when: FW.storyDone,
    done: FW.championship,
    text: 'objective.first-wilds.championship',
    at: at('world-arena'),
  },
  {
    id: 'first-wilds-handoff',
    scope: 'first-wilds',
    when: FW.championship,
    done: FW.handoffDone,
    text: 'objective.first-wilds.handoff',
    at: at('world-arena'),
  },
];

/** English text for the objective keys, for the strings table (ui-ux owns the table). */
export const FIRST_WILDS_OBJECTIVE_TEXT: Readonly<Record<string, string>> = {
  'objective.first-wilds.arrive': 'Head east to Emberroot and meet the Order’s Steward.',
  'objective.first-wilds.nest': 'Climb to the First Nest, north of Cinderfall Road.',
  'objective.first-wilds.camp': 'Regroup with the others at Stonecircle, east of Dawnstep Plain.',
  'objective.first-wilds.fossils': 'Stop the fleet’s dig at the Fossil Cliffs, south of Redrock Mesa.',
  'objective.first-wilds.tree': 'Follow the cores east to the Origin Tree, north of Heartwood.',
  'objective.first-wilds.championship': 'Enter the championship at the World Arena, east of Heartwood.',
  'objective.first-wilds.handoff': 'Find Professor Ashdown at the World Arena.',
};
