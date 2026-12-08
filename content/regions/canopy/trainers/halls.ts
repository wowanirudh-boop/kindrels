/**
 * The Canopy Ruins' six halls (trainers-competition §3.5; track T24): a master and three hall
 * trainers each, in the story order the region world gives (`CANOPY_HALL_AREAS`). Each hall has
 * its own elemental or strategic identity, as the hall buildings' signs say:
 *
 *   1 Rootfall Hall   bug and grass      swarms that wear a single foe down
 *   2 Pyramid Hall    ruin dragon        an old hall in an older building
 *   3 Highbough Hall  electric           storms in the canopy
 *   4 Reefmouth Hall  stealth and status what you cannot see is what beats you
 *   5 Sinkward Hall   terra              solid as the sinkhole town's walls
 *   6 Caldera Hall    terrain control    doubles; the field changes and the plan must too
 *
 * Only forms of the Canopy catalog are used; where a member's stage would reach a branch outside
 * the catalog, its form is pinned (`form`). Hall trainers pay route prizes (economy `expected.ts`).
 */
import type { AreaId, CrestId, HallId, TrainerId, TypeId } from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef } from '../../../../src/contracts/trainer';
import { m, REGION, trainer } from './_build';

const hallId = (s: string) => s as HallId;

/** The hall ids in story order (also `CANOPY_REGION.hallIds`). */
export const CANOPY_HALL_IDS = [
  hallId('canopy-rootfall'),
  hallId('canopy-pyramid'),
  hallId('canopy-highbough'),
  hallId('canopy-reefmouth'),
  hallId('canopy-sinkward'),
  hallId('canopy-caldera'),
] as const;

// ---- 1. Rootfall Hall: bug and grass ----

// PERFBAL: master 130–150 → 110–130, juniors → 75–105 (and the trail's top two route trainers
// → 80–105, so the master still tops them): naive first-hall wins 80% → 90%.
const rootfallMaster = trainer({
  id: 'canopy-hall-rootfall-master',
  name: 'Briony Marrow',
  title: 'Hive keeper',
  role: 'hallMaster',
  rel: [110, 130],
  story: 100,
  cls: 'beastmaster',
  ai: 'aggressor',
  team: [m('oakshoot'), m('nookfern'), m('noxfuzz'), m('mulchip')],
  intro: 'Every leaf in this hall has a tenant. Let us see how you handle a crowd.',
  after: 'Next, the Pyramid Hall on Lianaway, past the savanna. Old Dragon types.',
  defeat: 'The swarm parts for you. Take the Hive Crest.',
});

const rootfallJuniors = [
  trainer({
    id: 'canopy-hall-rootfall-1',
    name: 'Tobin',
    title: 'Hive tender',
    role: 'route',
    rel: [75, 105],
    story: 90,
    cls: 'beastmaster',
    ai: 'aggressor',
    team: [m('exojab')],
    intro: 'Mind the moss mats. Mind my Kindrel more.',
    after: 'The keeper taught me to swap when a matchup turns bad. It works.',
    defeat: 'Fair. Juno will not go so easy.',
  }),
  trainer({
    id: 'canopy-hall-rootfall-2',
    name: 'Wren Adair',
    title: 'Fern grower',
    role: 'route',
    rel: [75, 105],
    story: 95,
    cls: 'naturalist',
    ai: 'adaptive',
    team: [m('nookfern'), m('mulchip')],
    intro: 'Grass and bugs share this hall. So do we.',
    after: 'Fire and Air moves still scare my ferns. Bring them next time too.',
    defeat: 'You found the gaps in the leaves.',
  }),
  trainer({
    id: 'canopy-hall-rootfall-3',
    name: 'Kesi',
    title: 'Silk spinner',
    role: 'route',
    rel: [75, 105],
    story: 100,
    cls: 'tactician',
    ai: 'attrition',
    team: [m('mossnip'), m('noxfuzz')],
    intro: 'A web is patient. I am trying to be.',
    after: 'My silk catches slow Kindrels. Fast ones tear right through.',
    defeat: 'Torn through. Go on up.',
  }),
];

// ---- 2. Pyramid Hall: ruin dragons ----

const pyramidMaster = trainer({
  id: 'canopy-hall-pyramid-master',
  name: 'Osric Teal',
  title: 'Pyramid keeper',
  role: 'hallMaster',
  rel: [220, 240],
  story: 250,
  cls: 'combat-specialist',
  ai: 'strategist',
  team: [m('marblenip'), m('threnwhelp'), m('jaspling'), m('mossnip'), m('moxidart')],
  intro: 'The builders carved dragons on every step. They were not decoration.',
  after: 'Highbough is next, east through the trees. Its hall sits up on the canopy plaza.',
  defeat: 'The old stones approve. The Step Crest is yours.',
});

const pyramidJuniors = [
  trainer({
    id: 'canopy-hall-pyramid-1',
    name: 'Hobb',
    title: 'Step sweeper',
    role: 'route',
    rel: [160, 200],
    story: 230,
    cls: 'warden',
    ai: 'defensive',
    team: [m('onyxcoil'), m('moxidart')],
    intro: 'I sweep these steps every morning. Today I sweep you.',
    after: 'I sweep these steps every day. They never stay clean.',
    defeat: 'Swept aside. Fair enough.',
  }),
  trainer({
    id: 'canopy-hall-pyramid-2',
    name: 'Anouk',
    title: 'Glyph reader',
    role: 'route',
    rel: [170, 210],
    story: 240,
    cls: 'tactician',
    ai: 'counterSpecialist',
    team: [m('mythroll'), m('threnwhelp')],
    intro: 'The glyphs say a challenger falls here. They are often wrong.',
    after: 'The glyphs say to wait, I think. Ice moves help, I know that.',
    defeat: 'Wrong again. I will note it.',
  }),
  trainer({
    id: 'canopy-hall-pyramid-3',
    name: 'Dario Wick',
    title: 'Ruin scout',
    role: 'route',
    rel: [180, 220],
    story: 245,
    cls: 'combat-specialist',
    ai: 'aggressor',
    team: [m('jaspling'), m('marblenip')],
    intro: 'Dragons nest in the top chamber. Warm up on me first.',
    after: 'Dragon types hit hard. Save stamina for the big swings.',
    defeat: 'Past me, then. Good luck with the keeper.',
  }),
];

// ---- 3. Highbough Hall: electric ----

const highboughMaster = trainer({
  id: 'canopy-hall-highbough-master',
  name: 'Vesna Calloway',
  title: 'Storm chaser',
  role: 'hallMaster',
  rel: [300, 320],
  story: 350,
  cls: 'artificer',
  ai: 'opportunist',
  team: [m('tinsbill'), m('riftspin'), m('thrumbit'), m('noctkit'), m('mesmit')],
  intro: 'The best storms break right over this plaza. I built the hall here on purpose.',
  after: 'Take the east deck to the aqueduct. Reefmouth is at the river mouth.',
  defeat: 'What a crack of thunder that was! The Storm Crest, with my thanks.',
});

const highboughJuniors = [
  trainer({
    id: 'canopy-hall-highbough-1',
    name: 'Rafferty',
    title: 'Lightning rod',
    role: 'route',
    rel: [240, 280],
    story: 330,
    cls: 'artificer',
    ai: 'aggressor',
    team: [m('mesmit'), m('ohmbarb')],
    intro: 'Hair standing up? That is the hall saying hello.',
    after: 'Terra types laugh at Electric moves. Smart pick.',
    defeat: 'Grounded. Fine.',
  }),
  trainer({
    id: 'canopy-hall-highbough-2',
    name: 'Seren Lowe',
    title: 'Walkway lineman',
    role: 'route',
    rel: [250, 290],
    story: 340,
    cls: 'tactician',
    ai: 'opportunist',
    team: [m('thrumbit'), m('tanglewisp', { form: 'tanglewisp' })],
    intro: 'I keep the lamps lit up here. My Kindrels do the hard part.',
    after: 'I run the lamps on the walkways. Storms keep me busy.',
    defeat: 'Lights out for me. Go on.',
  }),
  trainer({
    id: 'canopy-hall-highbough-3',
    name: 'Mags',
    title: 'Thunder watcher',
    role: 'route',
    rel: [260, 300],
    story: 345,
    cls: 'naturalist',
    ai: 'adaptive',
    team: [m('noctkit'), m('riftspin')],
    intro: 'I count the seconds between flash and boom. Shall we count yours?',
    after: 'Fast Kindrels move first. Count speed, not just power.',
    defeat: 'Too quick to count.',
  }),
];

// ---- 4. Reefmouth Hall: stealth and status ----

const reefmouthMaster = trainer({
  id: 'canopy-hall-reefmouth-master',
  name: 'Sabine Moor',
  title: 'Harbour shade',
  role: 'hallMaster',
  rel: [380, 400],
  story: 500,
  cls: 'tactician',
  ai: 'disruptor',
  team: [m('icequill'), m('eeriefoal'), m('cowlwhip'), m('mortwig'), m('chasmole', { form: 'chasmseer' })],
  intro: 'You walked past three of my Kindrels on the way in. Did you notice?',
  after: 'North through Scrubreach lies Sinkward. Its hall is Terra.',
  defeat: 'You saw through it all. The Shade Crest is yours.',
});

const reefmouthJuniors = [
  trainer({
    id: 'canopy-hall-reefmouth-1',
    name: 'Corin',
    title: 'Net mender',
    role: 'route',
    rel: [300, 340],
    story: 480,
    cls: 'tactician',
    ai: 'disruptor',
    team: [m('maltap'), m('newtflick')],
    intro: 'Quiet now. The tide is listening.',
    after: 'Clearwater Drops fix most bad status. Carry a few, always.',
    defeat: 'Caught in my own net.',
  }),
  trainer({
    id: 'canopy-hall-reefmouth-2',
    name: 'Imelda Rook',
    title: 'Fog walker',
    role: 'route',
    rel: [310, 350],
    story: 490,
    cls: 'artificer',
    ai: 'attrition',
    team: [m('noxfuzz'), m('cowlwhip')],
    intro: 'Poison is slow. I am in no hurry.',
    after: 'Fog hides moves, not Kindrels. Watch what they do.',
    defeat: 'You were faster than the fog.',
  }),
  trainer({
    id: 'canopy-hall-reefmouth-3',
    name: 'Pascal',
    title: 'Lantern thief',
    role: 'route',
    rel: [320, 360],
    story: 495,
    cls: 'tactician',
    ai: 'opportunist',
    team: [m('nettlepuff'), m('eeriefoal')],
    intro: 'I only borrow lanterns. And victories.',
    after: 'I stole a lantern once. Gave it back. Mostly.',
    defeat: 'Returned with interest.',
  }),
];

// ---- 5. Sinkward Hall: terra ----

const sinkwardMaster = trainer({
  id: 'canopy-hall-sinkward-master',
  name: 'Garrick Dunn',
  title: 'Sinkhole digger',
  role: 'hallMaster',
  rel: [490, 510],
  story: 700,
  cls: 'warden',
  ai: 'defensive',
  team: [
    m('fieldbore'),
    m('oozeskip'),
    m('jotquoll'),
    m('loamsnout', { form: 'loamhulk' }),
    m('clodskip', { form: 'clodcrater' }),
    m('mudlid'),
  ],
  intro: 'The ground opened under this town and we are still here. Try to move us.',
  after: 'Up the north road: Frostcap, then the caldera. Its hall fights in pairs.',
  defeat: 'Moved, at last. The Bedrock Crest is yours.',
});

const sinkwardJuniors = [
  trainer({
    id: 'canopy-hall-sinkward-1',
    name: 'Bettany',
    title: 'Shoring hand',
    role: 'route',
    rel: [410, 450],
    story: 680,
    cls: 'warden',
    ai: 'defensive',
    team: [m('loamsnout', { form: 'loamhulk' }), m('onyxcoil')],
    intro: 'Every wall down here I propped up myself.',
    after: 'Terra walls fall to Water and Grass. Keep hitting.',
    defeat: 'That one I did not prop up well.',
  }),
  trainer({
    id: 'canopy-hall-sinkward-2',
    name: 'Yusuf Brand',
    title: 'Mud miner',
    role: 'route',
    rel: [420, 460],
    story: 690,
    cls: 'beastmaster',
    ai: 'attrition',
    team: [m('clodskip', { form: 'clodcrater' }), m('tuskpup', { form: 'tuskboulder' })],
    intro: 'Mud in the boots, mud in the battle. Welcome.',
    after: 'Mud in my boots, mud in my lunch. I love it here.',
    defeat: 'Clean win. Rare, down here.',
  }),
  trainer({
    id: 'canopy-hall-sinkward-3',
    name: 'Orla',
    title: 'Lamp surveyor',
    role: 'route',
    rel: [430, 470],
    story: 695,
    cls: 'naturalist',
    ai: 'adaptive',
    team: [m('jotquoll'), m('fieldbore'), m('mudlid')],
    intro: 'I map every crack. I have mapped yours already.',
    after: 'My map of the dig grows every week. So does the hole.',
    defeat: 'My map needs another line.',
  }),
];

// ---- 6. Caldera Hall: terrain control (doubles) ----

const calderaMaster = trainer({
  id: 'canopy-hall-caldera-master',
  name: 'Mireille Okon',
  title: 'Field shaper',
  role: 'hallMaster',
  rel: [680, 700],
  story: 860,
  cls: 'naturalist',
  ai: 'strategist',
  format: 'doubles',
  team: [
    m('hailcub'),
    m('nimbdip', { form: 'nimbstorm' }),
    m('mittenfold'),
    m('oasthatch', { form: 'oastcrown' }),
    m('oakshoot'),
    m('rheokit', { form: 'rheostorm' }),
  ],
  intro: 'Ash, rain, frost or vines: this floor becomes whatever I need. Two at a time.',
  after: 'Only Sunspire is left. Go through the lava tubes, then up the vent stair.',
  defeat: 'You changed with the field. The Caldera Crest is yours.',
});

const calderaJuniors = [
  trainer({
    id: 'canopy-hall-caldera-1',
    name: 'Teodor',
    title: 'Ash raker',
    role: 'route',
    rel: [580, 620],
    story: 840,
    cls: 'naturalist',
    ai: 'comboSpecialist',
    format: 'doubles',
    team: [m('oasthatch', { form: 'oastvolt' }), m('meltbead')],
    intro: 'Two fires burn hotter than one. Let me show you.',
    after: 'Fire on fire does little. Pick partners that cover each other.',
    defeat: 'Burned out. Well played.',
  }),
  trainer({
    id: 'canopy-hall-caldera-2',
    name: 'Lys Arden',
    title: 'Rain caller',
    role: 'route',
    rel: [590, 630],
    story: 850,
    cls: 'naturalist',
    ai: 'strategist',
    format: 'doubles',
    team: [m('nimbdip', { form: 'nimbburrow' }), m('mizzlet')],
    intro: 'It only rains in here when I ask. I am asking.',
    after: 'When the field changes, change your plan. Don’t wait.',
    defeat: 'The rain stopped for you.',
  }),
  trainer({
    id: 'canopy-hall-caldera-3',
    name: 'Brann',
    title: 'Crater mason',
    role: 'route',
    rel: [600, 640],
    story: 855,
    cls: 'warden',
    ai: 'defensive',
    format: 'doubles',
    team: [m('hailcub'), m('micaflit'), m('outcrag')],
    intro: 'I lay the stones; Mireille moves them. Today I hold them.',
    after: 'Pairs win when they help each other. Keep that for Sunspire.',
    defeat: 'The stones shifted. Go on through.',
  }),
];

interface HallSpec {
  id: HallId;
  areaId: string;
  master: TrainerDef;
  juniors: TrainerDef[];
  identity?: TypeId;
  philosophy: string;
  teaches: string;
  crest: string;
}

function hall(s: HallSpec): HallDef {
  return {
    id: s.id,
    regionId: REGION,
    areaId: s.areaId as AreaId,
    relLevel: s.master.relLevel,
    storyPos: s.master.storyPos,
    ...(s.identity !== undefined ? { identity: s.identity } : {}),
    philosophy: s.philosophy,
    format: s.master.format,
    leaderTeamSize: s.master.team.members.length,
    hallMasterId: s.master.id,
    juniorTrainerIds: s.juniors.map((j) => j.id as TrainerId),
    crestId: s.crest as CrestId,
    teaches: s.teaches,
  };
}

const [h1, h2, h3, h4, h5, h6] = CANOPY_HALL_IDS;

/** The six halls, in story order. */
export const CANOPY_HALLS: readonly HallDef[] = [
  hall({
    id: h1,
    areaId: 'rootfall-hall',
    master: rootfallMaster,
    juniors: rootfallJuniors,
    identity: 'bug',
    philosophy: 'Many small Kindrels, working as one, outlast one big one.',
    teaches: 'type matchups: bug and grass, and what beats them',
    crest: 'canopy-crest-hive',
  }),
  hall({
    id: h2,
    areaId: 'pyramid-hall',
    master: pyramidMaster,
    juniors: pyramidJuniors,
    identity: 'dragon',
    philosophy: 'Old strength is patient; read the opponent before you strike.',
    teaches: 'stamina budgeting against hard hitters',
    crest: 'canopy-crest-step',
  }),
  hall({
    id: h3,
    areaId: 'highbough-hall',
    master: highboughMaster,
    juniors: highboughJuniors,
    identity: 'electric',
    philosophy: 'Speed wins storms: strike first, strike often.',
    teaches: 'speed order and the Withdraw Call',
    crest: 'canopy-crest-storm',
  }),
  hall({
    id: h4,
    areaId: 'reefmouth-hall',
    master: reefmouthMaster,
    juniors: reefmouthJuniors,
    philosophy: 'What you cannot see is what beats you.',
    teaches: 'status conditions, the Recover Call and Analyse',
    crest: 'canopy-crest-shade',
  }),
  hall({
    id: h5,
    areaId: 'sinkward-hall',
    master: sinkwardMaster,
    juniors: sinkwardJuniors,
    identity: 'terra',
    philosophy: 'Stand firm and let the opponent tire on you.',
    teaches: 'defence, Brace and wearing a wall down',
    crest: 'canopy-crest-bedrock',
  }),
  hall({
    id: h6,
    areaId: 'caldera-hall',
    master: calderaMaster,
    juniors: calderaJuniors,
    philosophy: 'The field changes; the plan must change with it.',
    teaches: 'weather and terrain in doubles',
    crest: 'canopy-crest-caldera',
  }),
];

/** Every hall master and hall trainer. */
export const CANOPY_HALL_TRAINERS: readonly TrainerDef[] = [
  rootfallMaster,
  ...rootfallJuniors,
  pyramidMaster,
  ...pyramidJuniors,
  highboughMaster,
  ...highboughJuniors,
  reefmouthMaster,
  ...reefmouthJuniors,
  sinkwardMaster,
  ...sinkwardJuniors,
  calderaMaster,
  ...calderaJuniors,
];
