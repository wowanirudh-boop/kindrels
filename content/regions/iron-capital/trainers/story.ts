/**
 * Iron Capital trainers that only the region's story scenes battle (track GAP-STORYIDS): no tile,
 * no faction battle row. The scenes name them in `IRON_CAPITAL_TRAINERS` (story/spine.ts).
 *
 * - **Kasimir** at the arrival (`iron-capital-arrival`): a rival's fixed battle, built like the
 *   standard regions' rival slots, so his career roster comes out. It is the region's first
 *   battle, so his window sits with the depot officers at the region's start (150–200).
 * - **The draw-night depot sergeant and the east depot's guard** (`iron-capital-depots`): the
 *   Dominion holding the trains. The scene follows the front's break and comes before Stoll
 *   (480–520), so both sit just below her, with the Dominion's depot and bunker families.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { rivalStoryTrainerDef } from '../../../story/rivalTeams';
import { CLASS, trainer } from './common';
import { DOMINION } from './factions';

const REGION = 'iron-capital' as RegionId;

export const IRON_CAPITAL_STORY_KASIMIR: TrainerDef = rivalStoryTrainerDef(REGION, 'kasimir', {
  rel: [140, 170],
  story: 80,
  members: 5,
});

export const IRON_CAPITAL_DEPOT_SERGEANT: TrainerDef = trainer({
  id: 'iron-capital-depot-sergeant',
  name: 'Sergeant Brandl',
  title: 'Depot sergeant',
  role: 'factionGrunt',
  rel: [430, 460],
  s: 600,
  cls: CLASS.warden,
  ai: 'strategist',
  format: 'singles',
  faction: DOMINION,
  team: ['scrapmutt', 'tizzfly', 'sablepinch', 'tenebrit'],
  intro: 'Orders are orders. If you want the trains held, you will have to go through me.',
  defeat: 'Fine. The trains wait.',
});

export const IRON_CAPITAL_DEPOT_GUARD: TrainerDef = trainer({
  id: 'iron-capital-depot-guard',
  name: 'Private Oster',
  title: 'East depot guard',
  role: 'factionGrunt',
  rel: [440, 470],
  s: 610,
  cls: CLASS.warden,
  ai: 'strategist',
  format: 'singles',
  faction: DOMINION,
  team: ['logcub', 'scrapmutt', 'threnwhelp'],
  intro: 'Nobody told us to stop. We load until somebody does.',
  defeat: 'Somebody did. I will stop the loaders.',
});

/**
 * Side-quest opponents (track TOWNLIFE-iron-capital, `world/quests.ts`): no tile, no faction
 * battle row; a town or route NPC's script starts the battle while its quest is open.
 * - **Inspector Rauch** checks draw tags at Lock Nine (Canal Ward), just after the doubles hall
 *   town's own trainer (canal-ward: 150–190).
 * - **Officer Pech** nets wild Kindrels on Sawmill Trail for the draw quota (sawmill-trail:
 *   310–360).
 */
export const IRON_CAPITAL_QUEST_TRAINERS = {
  inspector: trainer({
    id: 'iron-capital-inspector-rauch',
    name: 'Inspector Rauch',
    title: 'Ministry inspector',
    role: 'factionGrunt',
    rel: [150, 190],
    s: 130,
    cls: CLASS.warden,
    ai: 'strategist',
    format: 'singles',
    faction: DOMINION,
    team: ['scrapmutt', 'tizzfly', 'sablepinch'],
    intro: 'Tag check. Every Kindrel through Lock Nine is checked.',
    defeat: 'Rules are rules. I step aside.',
  }),
  requisitioner: trainer({
    id: 'iron-capital-requisitioner-pech',
    name: 'Officer Pech',
    title: 'Requisition officer',
    role: 'factionGrunt',
    rel: [310, 360],
    s: 430,
    cls: CLASS.warden,
    ai: 'opportunist',
    format: 'singles',
    faction: DOMINION,
    team: ['logcub', 'threnwhelp', 'scrapmutt', 'tenebrit'],
    intro: 'These nets fill the draw quota. Ministry business.',
    defeat: 'Nets down. We are going back.',
  }),
} as const;

/**
 * The Iron Capital trainers only a story scene battles, from the region's catalog (the rival,
 * whose signature team is their own, is `IRON_CAPITAL_RIVAL_STORY_TRAINERS`).
 */
export const IRON_CAPITAL_STORY_TRAINERS: readonly TrainerDef[] = [
  IRON_CAPITAL_DEPOT_SERGEANT,
  IRON_CAPITAL_DEPOT_GUARD,
  IRON_CAPITAL_QUEST_TRAINERS.inspector,
  IRON_CAPITAL_QUEST_TRAINERS.requisitioner,
];

/** The rival a story scene battles here (outside the catalog checks, as every rival trainer). */
export const IRON_CAPITAL_RIVAL_STORY_TRAINERS: readonly TrainerDef[] = [IRON_CAPITAL_STORY_KASIMIR];
