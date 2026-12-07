/**
 * Canopy Ruins story hooks (track R5). The story bible (track T12b) is written in parallel, so
 * these are named, empty hooks: each marks a place the story will fill and carries no dialogue.
 * `script` stays empty until the story track writes it; the ids are stable so it can attach.
 *
 * The shape mirrors the script engine's `TriggerDef` for `interact` and `enterArea` triggers
 * (content may import only contracts). The hooks are not passed to the game yet: an empty script
 * does nothing, so there is nothing to run until the story lands.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';

export type StoryHook = {
  /** Stable hook id, `canopy-<what>`. */
  id: string;
  region: RegionId;
  areaId: string;
  /** Why the hook exists, in one line (the story track reads this). */
  purpose: string;
  once?: boolean;
  script: readonly EventCmd[];
} & ({ on: 'enterArea' } | { on: 'interact'; target: string });

const arrival = (areaId: string, purpose: string): StoryHook => ({
  id: `canopy-arrive-${areaId}`,
  region: 'canopy',
  areaId,
  on: 'enterArea',
  purpose,
  once: true,
  script: [],
});

/** Town arrival: the first time the player enters each town. */
export const CANOPY_ARRIVAL_HOOKS: readonly StoryHook[] = [
  arrival('rootfall', 'Arrival in the region, at the gate from the hub.'),
  arrival('highbough', 'Arrival in the canopy town.'),
  arrival('reefmouth', 'Arrival at the river mouth.'),
  arrival(
    'sinkward',
    'Arrival at the sinkhole town, where the collapse exposes the loom (story: "The Loom").',
  ),
  arrival('sunspire', 'Arrival at the championship venue.'),
];

/** Faction locations, the clue site and the venue. Names are proposals until the bible fixes them. */
export const CANOPY_PLACE_HOOKS: readonly StoryHook[] = [
  {
    id: 'canopy-faction-warden-lodge',
    region: 'canopy',
    areaId: 'highbough',
    on: 'interact',
    target: 'warden-lodge-keeper',
    purpose: 'A local faction location: the canopy wardens, on the lower walkway at Highbough (proposal).',
    script: [],
  },
  {
    id: 'canopy-faction-survey-camp',
    region: 'canopy',
    areaId: 'aqueduct-run',
    on: 'interact',
    target: 'survey-tent',
    purpose: 'The global-faction foreshadowing: a survey party camped on the aqueduct (story: Dominion).',
    script: [],
  },
  {
    id: 'canopy-clue-loom',
    region: 'canopy',
    areaId: 'great-sinkhole',
    on: 'interact',
    target: 'loom-inscription',
    purpose: 'The clue site: the loom chamber under Sinkward, with the inscription naming First Wilds.',
    script: [],
  },
  {
    id: 'canopy-venue-gatekeeper',
    region: 'canopy',
    areaId: 'sunspire',
    on: 'interact',
    target: 'venue-gatekeeper',
    purpose: 'The championship venue: the gatekeeper at the arena court.',
    script: [],
  },
];

export const CANOPY_STORY_HOOKS: readonly StoryHook[] = [...CANOPY_ARRIVAL_HOOKS, ...CANOPY_PLACE_HOOKS];

/**
 * Functional lines for the gift NPCs (the traversal items), as in the Tidewater slice: the story
 * track may replace the wording. Interaction hands over the item on the rack beside the person.
 */
export const CANOPY_TRIGGERS: readonly {
  id: string;
  on: 'interact';
  areaId: string;
  target: string;
  region: RegionId;
  script: readonly EventCmd[];
}[] = [
  gift(
    'rootfall',
    'rootfall-ranger',
    'Ranger',
    'The roots are steep. Take a line from the rack and hook it where the vines are thick.',
  ),
  gift(
    'reefmouth',
    'reefmouth-boatwright',
    'Boatwright',
    'Take a skiff from the rack. Stand up, paddle slow, and the river is yours.',
  ),
  gift(
    'sinkward',
    'sinkward-lamplighter',
    'Lamplighter',
    'Below the rim the dark is total. Take a lantern from the rack.',
  ),
  gift(
    'scrubreach',
    'scrubreach-nomad',
    'Nomad',
    'Wide soles for the soft sand. Take a pair from the rack; they are yours.',
  ),
];

function gift(areaId: string, target: string, speaker: string, line: string) {
  return {
    id: `${areaId}-${target}`,
    on: 'interact' as const,
    areaId,
    target,
    region: 'canopy' as RegionId,
    script: [{ cmd: 'say', speaker, lines: [line] }] as readonly EventCmd[],
  };
}
