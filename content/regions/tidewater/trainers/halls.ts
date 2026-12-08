/**
 * The six Tidewater halls (track T24; owner answer M4a for the buildings and themes, story
 * bible §4.2 for the people). Each hall has a master and three hall trainers who stand between
 * the door and the dais. Halls differ by element and by strategy:
 *
 *   1 Stiltmoor       water and grass   reads the tide: rain and recovery           singles, 4
 *   2 Upriver Mill    doubles           two sisters who never agree, until they battle  doubles, 4
 *   3 Lantern Market  electric          barges that rearrange: switching and tempo  singles, 5
 *   4 Saltreach       bug and poison    patience, hiding and slow pressure          singles, 5
 *   5 Headwater       ice               the miller who stops the river each winter  singles, 6
 *   6 Cinderfen       fire              heat that wears a team down, round by round singles, 6
 *
 * The bible lists the ice hall at Upriver Mill and the doubles hall at Delta Crown; the world
 * (M4a) puts the doubles hall at Upriver Mill and the ice hall at Headwater Pass. The buildings
 * win; the characters moved with their themes (logged in planning/decisions/T24-tidewater.md).
 *
 * Levels and stages come from the engine (band position and story position, design document
 * §10): the first hall's master fields first-stage Kindrels at any k; their threat at k = 7 is
 * AI tier 4 and kit 9, not their stage. Hall trainers have the route role (the contract has no
 * hall-trainer role), so their prizes and kit are a route trainer's.
 */
import type { AreaId, CrestId, HallId, RegionId, TrainerId, TypeId } from '../../../../src/contracts/ids';
import type { HallDef } from '../../../../src/contracts/trainer';
import { placementsOf, type TrainerSpot, trainer } from './define';
import { TIDEWATER_HALL_ORDER } from './plan';

const [H1, H2, H3, H4, H5, H6] = TIDEWATER_HALL_ORDER;

/** Master on the dais; hall trainers along the hall, left, right and near the door. */
const DAIS = [7, 2] as const;
const LEFT = [3, 7] as const;
const RIGHT = [12, 7] as const;
const NEAR = [10, 10] as const;

export const TIDEWATER_HALL_TRAINERS: readonly TrainerSpot[] = [
  // --- 1. Stiltmoor Hall: water and grass ---
  // PERFBAL: juniors 30 below their first bands, master 170–180 (plan.ts), and Osk leads with
  // Langlet, not Folihop (Air/Grass walled the Grass starter): naive first-hall wins 83% → 100%.
  trainer({
    id: 'tidewater-master-garrow',
    name: 'Nell Garrow',
    title: 'Hall master',
    role: 'hallMaster',
    rel: H1.master,
    story: H1.story,
    ai: 'strategist',
    classId: 'naturalist',
    archetype: 'rain-and-roots',
    team: ['bullfry@water-charm', 'boughkin', 'bobspin', 'nookfern'],
    intro: 'The tide turns twice a day here. Let us see if you can turn with it.',
    defeat: 'You read the water better than I did today. Take the Tide Crest.',
    after: 'Next is Upriver Mill, past the floodplain. The Vane twins battle in pairs.',
    at: [H1.areaId, ...DAIS, 'down'],
  }),
  trainer({
    id: 'tidewater-hall1-lio',
    name: 'Lio',
    title: 'Ferryhand',
    role: 'route',
    rel: [110, 140],
    story: H1.story,
    ai: 'aggressor',
    team: ['bobspin', 'elmsprig'],
    intro: 'Every ferry crossing starts with a push off the bank. Here is mine.',
    defeat: 'Swamped. Garrow will not go so easy on you.',
    after: 'Garrow reads the water. Air and Poison moves cut her grass.',
    at: [H1.areaId, ...LEFT, 'right'],
  }),
  trainer({
    id: 'tidewater-hall1-mags',
    name: 'Mags',
    title: 'Reed-cutter',
    role: 'route',
    rel: [120, 150],
    story: H1.story,
    ai: 'defensive',
    team: ['nookfern', 'langlet'],
    intro: 'Reeds bend, reeds grow back. So do my Kindrels.',
    defeat: 'Cut clean. Well done.',
    after: 'I cut reeds for the guild. Someone keeps stuffing them in the gates.',
    at: [H1.areaId, ...RIGHT, 'left'],
  }),
  trainer({
    id: 'tidewater-hall1-osk',
    name: 'Osk',
    title: 'Tide-watcher',
    role: 'route',
    rel: [100, 130],
    story: H1.story,
    ai: 'adaptive',
    team: ['langlet', 'bullfry'],
    intro: 'I log every tide in this hall. You are not on the chart yet.',
    defeat: 'Noted. High water, your favour.',
    after: 'High water today. Garrow likes high water.',
    at: [H1.areaId, ...NEAR, 'left'],
  }),

  // --- 2. Upriver Mill Hall: doubles ---
  trainer({
    id: 'tidewater-master-vane',
    name: 'Ines and Clemence Vane',
    title: 'Hall masters',
    role: 'hallMaster',
    rel: H2.master,
    story: H2.story,
    ai: 'comboSpecialist',
    classId: 'combat-specialist',
    archetype: 'millrace-pair',
    format: 'doubles',
    team: ['charlug@fire-charm', 'bullfry@water-charm', 'cirrip', 'bilgewig'],
    intro: 'We disagree about everything. Except this battle.',
    defeat: 'You split us. Nobody manages that. Take the Millrace Crest.',
    after: 'Next is Jory Pask in Lantern Market. Take a skiff past the mangrove.',
    at: [H2.areaId, ...DAIS, 'down'],
  }),
  trainer({
    id: 'tidewater-hall2-rook',
    name: 'Rook',
    title: 'Miller’s hand',
    role: 'route',
    rel: [270, 300],
    story: H2.story,
    ai: 'comboSpecialist',
    format: 'doubles',
    team: ['bowreed', 'cablefry'],
    intro: 'Two at once. Like millstones.',
    defeat: 'Ground down. Fair enough.',
    after: 'The twins share one plan. Break one and the plan breaks.',
    at: [H2.areaId, ...LEFT, 'right'],
  }),
  trainer({
    id: 'tidewater-hall2-sorrel',
    name: 'Sorrel',
    title: 'Sack-carrier',
    role: 'route',
    rel: [280, 310],
    story: H2.story,
    ai: 'opportunist',
    format: 'doubles',
    team: ['bladedart', 'folihop'],
    intro: 'The sisters taught me one thing: cover your partner.',
    defeat: 'I forgot my own lesson.',
    after: 'My lesson, again: knock out the healer first.',
    at: [H2.areaId, ...RIGHT, 'left'],
  }),
  trainer({
    id: 'tidewater-hall2-wick',
    name: 'Wick',
    title: 'Wheelwright',
    role: 'route',
    rel: [260, 290],
    story: H2.story,
    ai: 'adaptive',
    format: 'doubles',
    team: ['bristlepig', 'usnipede', 'cloakit'],
    intro: 'A wheel turns on two sides. Let us see yours.',
    defeat: 'Off the axle. You are ready.',
    after: 'Two wheels, one axle. Same with the Vanes.',
    at: [H2.areaId, ...NEAR, 'left'],
  }),

  // --- 3. Lantern Market Hall: electric ---
  trainer({
    id: 'tidewater-master-pask',
    name: 'Jory Pask',
    title: 'Hall master',
    role: 'hallMaster',
    rel: H3.master,
    story: H3.story,
    ai: 'opportunist',
    classId: 'tactician',
    archetype: 'barge-pivot',
    team: [
      'cymbolt@electric-charm',
      'tanglewisp>tanglevolt~-30',
      'tinsbill~-30',
      'revclick~-50',
      'cablefry~-50',
    ],
    intro: 'The barges move between rounds. So do my Kindrels. Keep up.',
    defeat: 'You kept your footing on a moving deck. The Lantern Crest is yours.',
    after: 'Next is Hesper Quayle in Saltreach, east of Eveningtide Flats.',
    at: [H3.areaId, ...DAIS, 'down'],
  }),
  trainer({
    id: 'tidewater-hall3-fen',
    name: 'Fen',
    title: 'Lamplighter',
    role: 'route',
    rel: [370, 400],
    story: H3.story,
    ai: 'aggressor',
    team: ['cablefry', 'tinsbill'],
    intro: 'I light the market every dusk. Tonight I light you up.',
    defeat: 'Fuse blown.',
    after: 'Jory’s sparks fizzle on Terra Kindrels.',
    at: [H3.areaId, ...LEFT, 'right'],
  }),
  trainer({
    id: 'tidewater-hall3-dory',
    name: 'Dory',
    title: 'Barge pilot',
    role: 'route',
    rel: [380, 410],
    story: H3.story,
    ai: 'counterSpecialist',
    team: ['crysflit', 'bitternook'],
    intro: 'Pask moves the barges. I move the Kindrels. Ready?',
    defeat: 'Run aground. Nicely steered.',
    after: 'The deck moves. Watch your feet, not the crowd.',
    at: [H3.areaId, ...RIGHT, 'left'],
  }),
  trainer({
    id: 'tidewater-hall3-quill',
    name: 'Quill',
    title: 'Stall-keeper',
    role: 'route',
    rel: [360, 390],
    story: H3.story,
    ai: 'opportunist',
    team: ['revclick', 'lampip'],
    intro: 'Everything at my stall has a price. This battle costs you nerve.',
    defeat: 'Sold out. Go on through.',
    after: 'Sold out of luck. Jory waits on the far barge.',
    at: [H3.areaId, ...NEAR, 'left'],
  }),

  // --- 4. Saltreach Hall: bug and poison ---
  trainer({
    id: 'tidewater-master-quayle',
    name: 'Hesper Quayle',
    title: 'Hall master',
    role: 'hallMaster',
    rel: H4.master,
    story: H4.story,
    ai: 'disruptor',
    classId: 'warden',
    archetype: 'salt-and-sting',
    team: ['bowreed@bug-charm', 'chimarrow', 'coronip', 'brookskip', 'nettlepuff'],
    intro: 'Salt takes a season to dry. I am just as patient.',
    defeat: 'You outwaited the pans. The Salt Crest, then.',
    after: 'Next is Tobin Kerrow, up Headwater Pass, north of Upriver Mill.',
    at: [H4.areaId, ...DAIS, 'down'],
  }),
  trainer({
    id: 'tidewater-hall4-brine',
    name: 'Tamsel',
    title: 'Salt raker',
    role: 'route',
    rel: [470, 500],
    story: H4.story,
    ai: 'attrition',
    team: ['icequill', 'usnipede'],
    intro: 'A little sting at a time. That is the Saltreach way.',
    defeat: 'Raked over. Quayle is waiting.',
    after: 'Quayle waits past the pans. Fire burns her bugs.',
    at: [H4.areaId, ...LEFT, 'right'],
  }),
  trainer({
    id: 'tidewater-hall4-cobb',
    name: 'Cobb',
    title: 'Pan hand',
    role: 'route',
    rel: [480, 510],
    story: H4.story,
    ai: 'disruptor',
    team: ['bilgewig', 'spurbrawl'],
    intro: 'You will be itching before the second turn.',
    defeat: 'All right, I am the one itching.',
    after: 'Poisoned? A Remedy Tonic clears it. Keep one handy.',
    at: [H4.areaId, ...RIGHT, 'left'],
  }),
  trainer({
    id: 'tidewater-hall4-adeline',
    name: 'Adeline',
    title: 'Brine tester',
    role: 'route',
    rel: [460, 490],
    story: H4.story,
    ai: 'defensive',
    team: ['tarnewtle', 'chillcurl'],
    intro: 'I test the brine by taste. I test challengers the same way.',
    defeat: 'Too salty for me.',
    after: 'Brine test: too salty. Your team: just right.',
    at: [H4.areaId, ...NEAR, 'left'],
  }),

  // --- 5. Headwater Hall: ice ---
  trainer({
    id: 'tidewater-master-kerrow',
    name: 'Tobin Kerrow',
    title: 'Hall master',
    role: 'hallMaster',
    rel: H5.master,
    story: H5.story,
    ai: 'defensive',
    classId: 'beastmaster',
    archetype: 'winter-weir',
    team: ['jamkit@ice-charm', 'firnfinch>firnlammer', 'cindrime', 'crysflit', 'chillcurl', 'icequill'],
    intro: 'Every winter I stop the river at the weir. Today I stop you.',
    defeat: 'The thaw came early. The Weir Crest is yours.',
    after: 'Last is Sable Wickett in Cinderfen, over the cliff band.',
    at: [H5.areaId, ...DAIS, 'down'],
  }),
  trainer({
    id: 'tidewater-hall5-hask',
    name: 'Hask',
    title: 'Ice cutter',
    role: 'route',
    rel: [570, 600],
    story: H5.story,
    ai: 'aggressor',
    team: ['loamsnout>loamhulk', 'cragpup'],
    intro: 'I cut blocks from the tarn all winter. Your team looks softer.',
    defeat: 'Cracked through.',
    after: 'Kerrow’s ice cracks under fire and rock.',
    at: [H5.areaId, ...LEFT, 'right'],
  }),
  trainer({
    id: 'tidewater-hall5-ivy',
    name: 'Ivy',
    title: 'Mountaineer',
    role: 'route',
    rel: [580, 610],
    story: H5.story,
    ai: 'counterSpecialist',
    team: ['nivisnout', 'jamkit'],
    intro: 'Rope, crampons, Kindrels. Never climb without all three.',
    defeat: 'Belay that. You win.',
    after: 'Rope tip: climb slow, battle fast.',
    at: [H5.areaId, ...RIGHT, 'left'],
  }),
  trainer({
    id: 'tidewater-hall5-anselm',
    name: 'Anselm',
    title: 'Weir hand',
    role: 'route',
    rel: [560, 590],
    story: H5.story,
    ai: 'defensive',
    team: ['lockantler', 'firnfinch>firnlammer'],
    intro: 'The weir holds because we hold. Show me you can hold.',
    defeat: 'The ice gave. Kerrow will not.',
    after: 'The weir freezes in winter. Kerrow likes it that way.',
    at: [H5.areaId, ...NEAR, 'left'],
  }),

  // --- 6. Cinderfen Hall: fire ---
  trainer({
    id: 'tidewater-master-wickett',
    name: 'Sable Wickett',
    title: 'Hall master',
    role: 'hallMaster',
    rel: H6.master,
    story: H6.story,
    ai: 'attrition',
    classId: 'artificer',
    archetype: 'slow-boil',
    team: [
      'oasthatch>oastcrown@fire-charm',
      'ignitad>ignaugur',
      'brewdash',
      'ruckspur>ruckblaze',
      'bonfox',
      'boilcalf',
    ],
    intro: 'Mud springs never boil over at once. They wear you down, round after round.',
    defeat: 'You kept your heads in the steam. Take the Ember Crest.',
    after: 'That’s all six crests. The championship waits at Delta Crown’s arena.',
    at: [H6.areaId, ...DAIS, 'down'],
  }),
  trainer({
    id: 'tidewater-hall6-cinder',
    name: 'Marten',
    title: 'Spring stoker',
    role: 'route',
    rel: [660, 690],
    story: H6.story,
    ai: 'aggressor',
    team: ['charlug>chartusk', 'tektibun>tektiflare'],
    intro: 'Keep the springs hot, Wickett says. I keep them very hot.',
    defeat: 'Banked. For now.',
    after: 'Water moves cool Wickett’s springs right down.',
    at: [H6.areaId, ...LEFT, 'right'],
  }),
  trainer({
    id: 'tidewater-hall6-ember',
    name: 'Ember',
    title: 'Bather',
    role: 'route',
    rel: [670, 700],
    story: H6.story,
    ai: 'opportunist',
    team: ['roastork', 'brazflit'],
    intro: 'The springs are lovely. Losing in them is not.',
    defeat: 'Out of the water I go.',
    after: 'The springs are lovely. Come soak once you’ve won.',
    at: [H6.areaId, ...RIGHT, 'left'],
  }),
  trainer({
    id: 'tidewater-hall6-sloane',
    name: 'Sloane',
    title: 'Mud-volcano guide',
    role: 'route',
    rel: [650, 680],
    story: H6.story,
    ai: 'attrition',
    team: ['hailcub', 'clodskip>clodcrater'],
    intro: 'I guide people around the vents. You walked straight into one.',
    defeat: 'Mind the steam on your way in.',
    after: 'Mind the steam. Wickett waits on the far ledge.',
    at: [H6.areaId, ...NEAR, 'left'],
  }),
];

const ids = (...xs: string[]) => xs as TrainerId[];

interface HallText {
  identity?: TypeId;
  philosophy: string;
  teaches: string;
  crest: string;
  size: number;
  juniors: string[];
  master: string;
}

const TEXT: Readonly<Record<string, HallText>> = {
  [H1.hallId]: {
    identity: 'water',
    philosophy: 'Read the tide and fight on it: rain, roots and steady recovery.',
    teaches: 'Weather and timing: when to press and when to wait for the turn.',
    crest: 'tidewater-crest-tide',
    size: 4,
    master: 'tidewater-master-garrow',
    juniors: ['tidewater-hall1-lio', 'tidewater-hall1-mags', 'tidewater-hall1-osk'],
  },
  [H2.hallId]: {
    philosophy: 'Two sides that never agree, until they battle together.',
    teaches: 'Doubles: covering a partner, spread moves and Coordinate.',
    crest: 'tidewater-crest-millrace',
    size: 4,
    master: 'tidewater-master-vane',
    juniors: ['tidewater-hall2-rook', 'tidewater-hall2-sorrel', 'tidewater-hall2-wick'],
  },
  [H3.hallId]: {
    identity: 'electric',
    philosophy: 'The barges rearrange between rounds: keep moving, keep the tempo.',
    teaches: 'Switching: Withdraw, momentum and reading the next matchup.',
    crest: 'tidewater-crest-lantern',
    size: 5,
    master: 'tidewater-master-pask',
    juniors: ['tidewater-hall3-fen', 'tidewater-hall3-dory', 'tidewater-hall3-quill'],
  },
  [H4.hallId]: {
    identity: 'poison',
    philosophy: 'Patience, hiding and slow pressure: salt dries a season at a time.',
    teaches: 'Status and attrition: poison, stamina drain and Recover.',
    crest: 'tidewater-crest-salt',
    size: 5,
    master: 'tidewater-master-quayle',
    juniors: ['tidewater-hall4-brine', 'tidewater-hall4-cobb', 'tidewater-hall4-adeline'],
  },
  [H5.hallId]: {
    identity: 'ice',
    philosophy: 'Stop the river each winter, and the fight with it.',
    teaches: 'Defence and stalling: Brace, bulky walls and outlasting a sweeper.',
    crest: 'tidewater-crest-weir',
    size: 6,
    master: 'tidewater-master-kerrow',
    juniors: ['tidewater-hall5-hask', 'tidewater-hall5-ivy', 'tidewater-hall5-anselm'],
  },
  [H6.hallId]: {
    identity: 'fire',
    philosophy: 'Heat that wears a team down, round after round.',
    teaches: 'Stamina budgeting: Rally, burns and a team that lasts.',
    crest: 'tidewater-crest-ember',
    size: 6,
    master: 'tidewater-master-wickett',
    juniors: ['tidewater-hall6-cinder', 'tidewater-hall6-ember', 'tidewater-hall6-sloane'],
  },
};

const region: RegionId = 'tidewater';

/** The six halls, in story order (`RegionDef.hallIds` should list `TIDEWATER_HALL_IDS`). */
export const TIDEWATER_HALLS: readonly HallDef[] = TIDEWATER_HALL_ORDER.map((h) => {
  const t = TEXT[h.hallId] as HallText;
  return {
    id: h.hallId as HallId,
    regionId: region,
    areaId: h.areaId as AreaId,
    relLevel: h.master,
    storyPos: h.story,
    ...(t.identity ? { identity: t.identity } : {}),
    philosophy: t.philosophy,
    format: h.hallId === H2.hallId ? 'doubles' : 'singles',
    leaderTeamSize: t.size,
    hallMasterId: t.master as TrainerId,
    juniorTrainerIds: ids(...t.juniors),
    crestId: t.crest as CrestId,
    teaches: t.teaches,
  };
});

/** The hall ids in story order, for the region's `hallIds`. */
export const TIDEWATER_HALL_IDS: readonly HallId[] = TIDEWATER_HALLS.map((h) => h.id);

export const TIDEWATER_HALL_PLACEMENTS = placementsOf(TIDEWATER_HALL_TRAINERS);
