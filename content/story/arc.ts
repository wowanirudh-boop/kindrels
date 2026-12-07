/**
 * The global arc as data (content/story/bible.md §2–§4): the chapter ladder, the five
 * clues, each region's premise, hall themes, clue and handoff, and the facts a rival beat
 * may rely on. Scene tracks build their scenes against these ids.
 */
import { type ClueId, clueId, type FlagId, flagId, type RegionId } from '../../src/contracts/ids';
import type { BeatNo } from '../../src/contracts/story';
import type { BeatWindow, ChapterOutline } from './types';

export const CHAPTERS: readonly ChapterOutline[] = [
  {
    chapter: 0,
    atCount: 0,
    place: 'hub',
    title: 'Enrolment',
    summary:
      'Meridian University. The player meets Ashdown and the five rivals, joins the Atlas Project, takes a field kit and picks a first region.',
  },
  {
    chapter: 1,
    atCount: 1,
    place: 'hub',
    title: 'First symposium',
    summary:
      'The rivals compare notes. Theo asks about the withdrawn Ashdown–Strand paper and Ashdown changes the subject.',
  },
  {
    chapter: 2,
    atCount: 2,
    place: 'hub',
    title: 'The empty drawer',
    summary:
      'The archive is broken into and the withdrawn paper is gone. Liberation Front pickets wait at the gate; Nadia stops to talk.',
  },
  {
    chapter: 3,
    atCount: 3,
    place: 'hub',
    title: 'The first rankings',
    summary:
      'The first world rankings are posted. A Front protest stops the ceremony; Nadia argues with them in public and keeps her place.',
  },
  {
    chapter: 4,
    atCount: 4,
    place: 'hub',
    title: 'The confession',
    summary:
      'Ashdown tells the paper’s history. Kasimir’s family receives a conscription notice for their Kindrels.',
  },
  {
    chapter: 5,
    atCount: 5,
    place: 'hub',
    title: 'Convergence',
    summary:
      'The five clues together point to Sky Shelf; the islanders’ distress call arrives; the university charters a crossing.',
  },
  {
    chapter: 6,
    place: 'sky-shelf',
    title: 'The Lift',
    summary:
      'The Ascendancy revealed: forced evolution in Halo Spire’s labs, and a ledger that ships its results.',
  },
  {
    chapter: 7,
    place: 'iron-capital',
    title: 'Conscription',
    summary: 'The Dominion revealed: the lottery, the records, the Iron Fleet; Kael censured and gone.',
  },
  {
    chapter: 8,
    place: 'first-wilds',
    title: 'Firstborn',
    summary:
      'Project Rootstock at the origin tree; the Firstborn wakes and answers: change is earned, never given.',
  },
  {
    chapter: 9,
    atCount: 8,
    place: 'first-wilds',
    title: 'World Arena',
    summary: 'The global championship, the first event of the endgame; then the epilogue.',
  },
];

/**
 * Beat windows (see `BeatWindow`): beat 1 plays at index 1–3, beat 2 at 2–4 and beat 3 at
 * 3–5, so these hold in every region order. tests/sim/story checks them against the engine.
 */
export const BEAT_WINDOWS: Readonly<Record<BeatNo, BeatWindow>> = {
  1: { after: 0, before: 3 },
  2: { after: 1, before: 4 },
  3: { after: 2, before: 5 },
};

export interface RegionOutline {
  regionId: RegionId;
  /** The story's working title. */
  title: string;
  premise: string;
  /** One line per hall: 6 per standard region, 5/7/5 in the advanced ones (owner answer M4 a). */
  halls: readonly string[];
  /** Standard regions: the clue the region yields. */
  clue?: ClueId;
  /** Advanced regions: the flag that hands the story to the next region. */
  handoff?: FlagId;
  /** What carries the player on: the clue's meaning, or the cause of the next region. */
  next: string;
}

export const HALLS_PER_STANDARD_REGION = 6;
export const HALLS_PER_ADVANCED_REGION: Readonly<Record<string, number>> = {
  'sky-shelf': 5,
  'iron-capital': 7,
  'first-wilds': 5,
};

export const REGION_OUTLINES: readonly RegionOutline[] = [
  {
    regionId: 'tidewater',
    title: 'The Sluice',
    premise:
      'The Lantern Market guild builds tidal sluices against the floods; an Order cell sabotages them to save the mangrove silt. Both are right.',
    halls: [
      'Stiltmoor — water and grass: a hall master who reads the tide and fights on it.',
      'Reed Maze — bug and poison: patience, hiding and slow pressure.',
      'Lantern Market — electric: a barge hall that rearranges between rounds.',
      'Mud Springs — fire: heat that wears a team down, round after round.',
      'Upriver Mill — ice: a miller who stops the river each winter, and the fight with it.',
      'Delta Crown — doubles: two sisters who never agree, until they battle.',
    ],
    clue: clueId('starfall-mosaic'),
    next: 'Catacomb mosaics: a falling star, and Kindrels changing shape around it.',
  },
  {
    regionId: 'terrace',
    title: 'The Patient One',
    premise:
      'Mistcloister keeps the Elder, a Kindrel four centuries old. The Continuum comes to study its long life; its rig warms the ice caves above a swelling glacier lake.',
    halls: [
      'Stepvale — endurance: the terrace farmers’ hall; outlast, then win.',
      'Mistcloister — fighting and psychic: discipline of body and mind, as the keepers teach.',
      'Ice Caves — ice and terra: footing, weight and the cold that holds a slope together.',
      'Ropehang — air: a bridge hall where the wind picks a side.',
      'Gorge Springs — fire: a smith who heats slowly and strikes once.',
      'Mirrormere — adaptive: a hall master who copies your last plan and makes it better.',
    ],
    clue: clueId('elder-resonance'),
    next: 'The Elder’s long life is tied to Astra crystal grown into its body.',
  },
  {
    regionId: 'starwell',
    title: 'Stone Rush',
    premise:
      'Astra stone turns up in the meteor crater. Prospectors flood in, the digging cracks the tombs and wells, and every crate ships to a buyer who signs only “S.”',
    halls: [
      'Canyonmouth — rock and terra: the canyon’s own walls as cover.',
      'Lava Fields — fire: heat and attrition at the crater’s edge.',
      'Starwell Dome — astra and light: the astronomers’ hall, fought under the open roof.',
      'Sun-Clock Pillars — precision: a hall master who wins by timing, not force.',
      'Fogwharf — coastal water: where the desert meets the sea, in fog.',
      'Oasis Rest — night battlefield: a hall fought only after dark.',
    ],
    clue: clueId('star-chart'),
    next: 'The observatory’s old charts: the Starfall’s path, and pieces that “stayed in the sky”.',
  },
  {
    regionId: 'fjord',
    title: 'Dark Beacon',
    premise:
      'The Liberation Front frees Beaconholm’s lighthouse Kindrels and a ferry runs aground; the player also finds Copperhold working Kindrels to exhaustion in the old mine.',
    halls: [
      'Harrowhaven — water and ice weather: a hall master who calls the squall.',
      'Copper Mine — metal: a miners’ hall, honest work, heavy hitters.',
      'Drowned Church — ghost: quiet, patient, and harder than it looks.',
      'Whale-Bone Arch — air: gusts off the cliffs and a long drop.',
      'Steamholt — fire: a spa keeper’s warm welcome and hot temper.',
      'Northsound — doubles: two ferry pilots who fight as one crew.',
    ],
    clue: clueId('isolated-lineage'),
    next: 'Sea-cave Kindrels that changed differently in isolation: evolution follows experience.',
  },
  {
    regionId: 'canopy',
    title: 'The Loom',
    premise:
      'A sinkhole opens the ruin-builders’ Loom, which wakes. Nearby Kindrels change too fast and wrongly, and the canopy migration stalls.',
    halls: [
      'Highbough — bug and grass: the walkways’ keepers and their swarms.',
      'Step-Pyramid — ruin dragon: an old hall in an older building.',
      'Rootfall — electric: storms in the canopy, and a hall master who loves them.',
      'Forest Floor — stealth and status: what you cannot see is what beats you.',
      'Sinkward — terra: the sinkhole town’s diggers, solid as their walls.',
      'Sunspire — terrain control: the field changes; the plan must too.',
    ],
    clue: clueId('loom-engine'),
    next: 'The ruin-builders’ engine for forcing change, and an inscription naming First Wilds.',
  },
  {
    regionId: 'sky-shelf',
    title: 'The Lift',
    premise:
      'The islands are sinking. The Ascendancy’s Halo Spire academy sells forced evolution as progress while the islands’ Astra cores are mined.',
    halls: [
      'Anchorrest — astra: the oldest island, and the stone that holds it up.',
      'Driftmere — air: gondola lines and the wind lifts between them.',
      'Lattice — psychic and metal: the lab town’s hall, cold and exact.',
      'Undershore — combo: two moves, one action, and the nerve to time them.',
      'Halo Spire — dragon: the academy’s champion hall, proud and fair.',
    ],
    handoff: flagId('sky-shelf-ledger'),
    next: 'Strand’s shipping ledger names the Dominion’s Ministry of Supply and Project Rootstock.',
  },
  {
    regionId: 'iron-capital',
    title: 'Conscription',
    premise:
      'A lottery takes household Kindrels into service. The Front plans a mass release that would stampede the districts.',
    halls: [
      'Foundry Ward — metal: a forge hall that tests what you are made of.',
      'Canal Ward — electric: the capital’s power, and who it serves.',
      'Quarrytown — poison: slow, patient, and fair about it.',
      'Grainhold — fighting: farmers who fight like they work.',
      'Old Quarter — dark tactical: an old spy who plays the long game.',
      'Portwatch — doubles: two dock captains who share one plan.',
      'Geothermal Field — fire endurance: the forges’ heat, battle after battle.',
    ],
    handoff: flagId('iron-capital-fleet-charts'),
    next: 'Kael leaves with the Iron Fleet for First Wilds; Kasimir hands over the fleet’s charts.',
  },
  {
    regionId: 'first-wilds',
    title: 'Firstborn',
    premise:
      'The Dominion digs at the origin tree to force the source itself. The Preservation Order turns out to be the Wilds’ old guardian.',
    halls: [
      'Emberroot — the elder of fire and patience: heat that waits.',
      'Stonecircle — the elder of rock and memory: every battle remembered.',
      'Mirror Lake — the elder of water and change: adapt, or be carried.',
      'Fossil Cliffs — the elder of dragon and time: the oldest lineage still alive.',
      'Origin Tree — the elder of grass and growth: change earned, never given.',
    ],
    handoff: flagId('first-wilds-firstborn'),
    next: 'The Firstborn has answered; the World Arena opens for the global championship.',
  },
];
