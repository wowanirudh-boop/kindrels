/**
 * Where Canopy's scenes play in the world: each scene is bound to one of the named, empty story
 * hooks the region track left in `world/scripts.ts` (`CANOPY_STORY_HOOKS`, listed in
 * content/regions/canopy/NOTES.md). An arrival hook fires when the player enters the town; a
 * place hook fires when the player interacts with its target (the lodge keeper, the survey
 * tent, the inscription, the venue gatekeeper). The scene plays there once its gate holds. Also
 * the region's story gate, its objective line ("Next:") and the objectives' English text.
 */
import { type AreaId, areaId } from '../../../../src/contracts/ids';
import type { ObjectiveDef, RegionStoryDef } from '../../../../src/contracts/story';
import { CN } from './spine';

/** The hook ids this story uses (every hook in the region track's `CANOPY_STORY_HOOKS`). */
export const CANOPY_HOOK_IDS = [
  'canopy-arrive-mossgate',
  'canopy-arrive-rootfall',
  'canopy-arrive-highbough',
  'canopy-arrive-reefmouth',
  'canopy-arrive-sinkward',
  'canopy-arrive-sunspire',
  'canopy-faction-warden-lodge',
  'canopy-faction-survey-camp',
  'canopy-clue-loom',
  'canopy-venue-gatekeeper',
] as const;
export type CanopyHookId = (typeof CANOPY_HOOK_IDS)[number];

/** Scene id → the hook it plays at. Several scenes may share a hook; they play in data order. */
export const CANOPY_SCENE_HOOKS: Readonly<Record<string, CanopyHookId>> = {
  'canopy-arrival': 'canopy-arrive-mossgate',
  'canopy-council': 'canopy-faction-warden-lodge',
  'canopy-river': 'canopy-arrive-reefmouth',
  'canopy-dig': 'canopy-arrive-sinkward',
  'canopy-loom': 'canopy-clue-loom',
  'canopy-guardian': 'canopy-clue-loom',
  'canopy-migration': 'canopy-arrive-sinkward',
  'canopy-championship': 'canopy-venue-gatekeeper',
  'canopy-handoff': 'canopy-venue-gatekeeper',
  'canopy-highbough': 'canopy-arrive-highbough',
  'canopy-survey-camp': 'canopy-faction-survey-camp',
  'canopy-sunspire': 'canopy-arrive-sunspire',
};

/** Canopy's core story is done, championship included (the travel desk reads this). */
export const CANOPY_STORY_GATE: RegionStoryDef = {
  regionId: 'canopy',
  coreDone: `${CN.storyDone} && ${CN.championship}`,
};

/**
 * The flags the world's region completion needs besides the championship
 * (`WorldSystemsOptions.coreFlags`).
 */
export const CANOPY_CORE_FLAGS: readonly string[] = [CN.storyDone];

const at = (id: string): AreaId => areaId(id);

/** The "Next:" line in Canopy, first match wins. */
export const CANOPY_OBJECTIVES: readonly ObjectiveDef[] = [
  {
    id: 'canopy-arrive',
    scope: 'canopy',
    when: 'true',
    done: CN.arrived,
    text: 'objective.canopy.arrive',
    at: at('mossgate'),
  },
  {
    id: 'canopy-council',
    scope: 'canopy',
    when: CN.arrived,
    done: CN.councilMet,
    text: 'objective.canopy.council',
    at: at('highbough'),
  },
  {
    id: 'canopy-river',
    scope: 'canopy',
    when: CN.councilMet,
    done: CN.helpAsked,
    text: 'objective.canopy.river',
    at: at('reefmouth'),
  },
  {
    id: 'canopy-dig',
    scope: 'canopy',
    when: CN.helpAsked,
    done: CN.digMet,
    text: 'objective.canopy.dig',
    at: at('sinkward'),
  },
  {
    id: 'canopy-loom',
    scope: 'canopy',
    when: CN.digMet,
    done: CN.clue,
    text: 'objective.canopy.loom',
    at: at('great-sinkhole'),
  },
  {
    id: 'canopy-guardian',
    scope: 'canopy',
    when: CN.clue,
    done: CN.loomStopped,
    text: 'objective.canopy.guardian',
    at: at('great-sinkhole'),
  },
  {
    id: 'canopy-migration',
    scope: 'canopy',
    when: CN.loomStopped,
    done: CN.storyDone,
    text: 'objective.canopy.migration',
    at: at('sinkward'),
  },
  {
    id: 'canopy-championship',
    scope: 'canopy',
    when: CN.storyDone,
    done: CN.championship,
    text: 'objective.canopy.championship',
    at: at('sunspire'),
  },
  {
    id: 'canopy-handoff',
    scope: 'canopy',
    when: CN.championship,
    done: CN.handoffDone,
    text: 'objective.canopy.handoff',
    at: at('sunspire'),
  },
];

/** English text for the objective keys, for the strings table (ui-ux owns the table). */
export const CANOPY_OBJECTIVE_TEXT: Readonly<Record<string, string>> = {
  'objective.canopy.arrive': 'Meet the gate ranger in Mossgate.',
  'objective.canopy.council': 'Go east to Highbough and meet the council at the warden lodge.',
  'objective.canopy.river': 'Follow the aqueduct east to Reefmouth and talk to the boatwrights.',
  'objective.canopy.dig': 'Take the north road through Scrubreach to the dig at Sinkward.',
  'objective.canopy.loom': 'Take a lantern down the cellar stair to the loom chamber.',
  'objective.canopy.guardian': 'Stop the Loom in the chamber under Sinkward.',
  'objective.canopy.migration': 'Climb back up to the Sinkward rim.',
  'objective.canopy.championship': 'Enter the championship at Sunspire.',
  'objective.canopy.handoff': 'Say your goodbyes at Sunspire.',
};
