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
import type {
  AreaId,
  CallId,
  CrestId,
  FamilyId,
  HallId,
  MoveId,
  TrainerId,
  TypeId,
} from '../../../../src/contracts/ids';
import type { Difficulty, HallDef, TrainerDef } from '../../../../src/contracts/trainer';
import { m, REGION, trainer } from './_build';

const fam = (s: string) => s as FamilyId;

/**
 * Owner decision v0.76 (track LEADERS-canopy): on Hard and Master a non-core member gives way to
 * a stronger alternate in the same slot, and halls 1–4 add members (Hard 6, Master 8).
 */
const EASY: Difficulty[] = ['casual', 'normal'];
const HM: Difficulty[] = ['hard', 'master'];
const MO: Difficulty[] = ['master'];
const mv = (s: string) => s as MoveId;
const call = (s: string) => s as CallId;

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
  ai: 'counterSpecialist',
  // Pivot: five bodies that cover each other's weaknesses, and a keeper who swaps to the one
  // that shrugs off your move. Fire (and Air, Rock) hits nearly the whole swarm.
  // Three (GDD v0.72, hall 1): bug, grass/metal and poison/bug cover each other's weaknesses.
  // This is curve1's own trio; with Oxsickle as the win condition the naive first-hall check
  // fell to 43-77%, so the grass/metal wall Oakshoot, which the swarm swaps to, is the win
  // condition now (planning/leaders-canopy/STATUS.md).
  team: [
    m('mulchip'),
    m('oakshoot'),
    m('noxfuzz', { difficulties: EASY }),
    m('oxsickle', { difficulties: HM }),
    m('mudlid', { difficulties: HM }),
    m('meltbead', { difficulties: HM }),
    m('lyngdrone', { difficulties: HM }),
    m('mazemite', { difficulties: MO }),
    m('mortwig', { difficulties: MO }),
  ],
  plan: {
    archetype: 'pivot',
    lead: fam('mulchip'),
    winCondition: [fam('oakshoot')],
    switchRule: 'pivot',
    keyCalls: [call('withdraw')],
    counter: 'Use the type the whole swarm fears (Fire, Air, Rock), not the move that was best a turn ago.',
  },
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
    intro: 'One Kindrel, one punch. If it lands on you badly, swap out. The keeper will.',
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
    ai: 'counterSpecialist',
    team: [m('nookfern'), m('mulchip')],
    plan: { archetype: 'pivot', counter: 'Find the move that hurts both.' },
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
    ai: 'counterSpecialist',
    team: [m('mossnip'), m('noxfuzz')],
    plan: { archetype: 'pivot', counter: 'Find the move that hurts both.' },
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
  // Set-up sweeper: the rock lead slows you and walls; the ruin dragon at the back bows twice
  // (Regal Poise) and sweeps. Light takes no Dragon damage; Ice, Astra, Dragon hit it 2×.
  // Three (GDD v0.72, hall 2): the slowing wall, a dragon that roars, and the sweeper.
  team: [
    m('marblenip', { moves: ['shard-scatter', 'crag-crash', 'granite-set', 'steady-breath'] }),
    m('moxidart', { difficulties: EASY, offset: -140 }),
    m('oldbrowse', { difficulties: HM }),
    m('threnwhelp', {
      offset: -140,
      moves: ['steady-breath', 'ancestral-blast', 'soul-siphon', 'wisp-bolt'],
    }),
    m('mossnip', { difficulties: HM }),
    m('jaspling', { form: 'jasprout', difficulties: HM }),
    m('nacrab', { difficulties: HM }),
    m('tuskpup', { form: 'tuskruff', difficulties: MO }),
    m('outcrag', { difficulties: MO }),
  ],
  plan: {
    archetype: 'setupSweeper',
    lead: fam('marblenip'),
    winCondition: [fam('threnwhelp')],
    keyMoves: [mv('steady-breath'), mv('shard-scatter')],
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'Strike the dragon while it bows; Light walls its dragon moves, Ice and Astra hit it 2×.',
  },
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
    // A ramp into the hall (blind playtest, speedrun-canopy: the first junior at level 9
    // against a party of 5–7 was a spike with no warning): 150–180, then 165–200, 180–215.
    rel: [150, 180],
    story: 230,
    cls: 'warden',
    ai: 'defensive',
    team: [
      m('onyxcoil'),
      m('moxidart', { moves: ['battle-cry', 'crushing-hug', 'ancestral-blast', 'steady-breath'] }),
    ],
    plan: {
      archetype: 'setupSweeper',
      keyMoves: [mv('battle-cry')],
      counter: 'Hit it while it roars.',
    },
    intro: 'I sweep these steps every morning. My dragon roars once, then sweeps you.',
    after: 'I sweep these steps every day. They never stay clean.',
    defeat: 'Swept aside. Fair enough.',
  }),
  trainer({
    id: 'canopy-hall-pyramid-2',
    name: 'Anouk',
    title: 'Glyph reader',
    role: 'route',
    rel: [165, 200],
    story: 240,
    cls: 'tactician',
    ai: 'counterSpecialist',
    team: [
      m('mythroll'),
      m('threnwhelp', { moves: ['ancestral-blast', 'soul-siphon', 'dawn-ray', 'steady-breath'] }),
    ],
    plan: {
      archetype: 'setupSweeper',
      keyMoves: [mv('steady-breath')],
      counter: 'Do not let it bow twice.',
    },
    intro: 'The glyphs say a challenger falls here. They are often wrong.',
    after: 'The glyphs say to wait, I think. Ice moves help, I know that.',
    defeat: 'Wrong again. I will note it.',
  }),
  trainer({
    id: 'canopy-hall-pyramid-3',
    name: 'Dario Wick',
    title: 'Ruin scout',
    role: 'route',
    rel: [180, 215],
    story: 245,
    cls: 'combat-specialist',
    ai: 'aggressor',
    team: [
      m('marblenip'),
      m('jaspling', { moves: ['horncrest-charge', 'ambush-maul', 'crushing-hug', 'regal-poise'] }),
    ],
    plan: {
      archetype: 'setupSweeper',
      lead: fam('marblenip'),
      keyMoves: [mv('regal-poise')],
      counter: 'Hit the dragon the moment it comes in.',
    },
    intro: 'My stone holds the door while my dragon gets ready. Warm up on me first.',
    after: 'A dragon that bows is not hitting you. That is your turn.',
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
  // Speed control: Following Wind from the lead, paralysis and priority, so her storm always
  // moves first. Terra ignores Electric; Recover cures paralysis; the wind lasts four turns.
  team: [
    m('micaflit', { moves: ['favouring-wind', 'swoop', 'crystal-ray', 'shard-scatter'] }),
    m('thrumbit', { moves: ['numbing-pulse', 'jolt-dash', 'arc-lance', 'husk-breaker'] }),
    m('riftspin', { moves: ['jolt-dash', 'numbing-pulse', 'arc-lance', 'crystal-ray'] }),
    m('noctkit', { difficulties: EASY }),
    m('rheokit', { form: 'rheowyrm', difficulties: HM }),
    m('tinsbill'),
    m('mesmit', { moves: ['arc-lance', 'mind-spike', 'calm-focus', 'dawn-ray'] }),
    m('cirrip', { difficulties: MO }),
    m('tanglewisp', { form: 'tangleflare', difficulties: MO }),
  ],
  plan: {
    archetype: 'speedControl',
    lead: fam('micaflit'),
    winCondition: [fam('mesmit')],
    keyMoves: [mv('favouring-wind'), mv('numbing-pulse'), mv('jolt-dash')],
    switchRule: 'preserveWinCondition',
    counter: 'Terra ignores Electric; cure the paralysis (Recover); guard or Brace until the wind drops.',
  },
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
    team: [
      m('mesmit', { moves: ['calm-focus', 'mind-spike', 'arc-lance', 'dawn-ray'] }),
      m('ohmbarb', { moves: ['numbing-pulse', 'jolt-dash', 'arc-lance', 'echo-burst'] }),
    ],
    plan: { archetype: 'speedControl', keyMoves: [mv('numbing-pulse')], counter: 'Cure the numbing.' },
    intro: 'Hair standing up? That is the hall saying hello. Now hold still.',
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
    team: [
      m('micaflit', { moves: ['favouring-wind', 'gale-slice', 'crystal-ray', 'crag-crash'] }),
      m('thrumbit'),
    ],
    plan: {
      archetype: 'speedControl',
      lead: fam('micaflit'),
      keyMoves: [mv('favouring-wind')],
      counter: 'The wind lasts four turns.',
    },
    intro: 'I keep the lamps lit up here. My Kindrels do the hard part.',
    after: 'My wind blows for four turns. Count them, and hit back on the fifth.',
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
    team: [
      m('noctkit', { moves: ['jolt-dash', 'arc-lance', 'gloom-pulse', 'crushing-hug'] }),
      m('riftspin'),
      m('thrumbit', { difficulties: ['hard'] }),
      m('tanglewisp', { difficulties: ['hard'] }),
    ],
    plan: { archetype: 'speedControl', keyMoves: [mv('jolt-dash')], counter: 'Priority strikes first.' },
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
  ai: 'attrition',
  // Stall: venom, sleep and Goad, then guards and heals while the status ticks. Cure it
  // (Recover, Clearwater Drops), switch the sleeper out, and hit between her guards.
  team: [
    m('icequill', { moves: ['hold-fast', 'blight-pulse', 'frost-lance', 'frost-armour'] }),
    m('mizzlet', { moves: ['drowsy-pollen', 'deluge-beam', 'current-ram', 'breaker-slam'] }),
    m('mortwig', { moves: ['goad', 'ambush-maul', 'drone-wave', 'gloom-pulse'] }),
    m('nettlepuff', { difficulties: EASY }),
    m('maltap', { difficulties: HM }),
    m('eeriefoal', { moves: ['steady-breath', 'soul-siphon', 'wraith-raid', 'lingering-dread'] }),
    m('chasmole', { form: 'chasmdig', moves: ['steady-breath', 'mind-spike', 'umbral-wave', 'calm-focus'] }),
    m('cowlwhip', { difficulties: MO }),
    m('muckdrift', { difficulties: MO }),
  ],
  plan: {
    archetype: 'stall',
    lead: fam('icequill'),
    winCondition: [fam('chasmole')],
    keyMoves: [mv('hold-fast'), mv('drowsy-pollen'), mv('goad'), mv('steady-breath')],
    switchRule: 'threatened',
    counter: 'Cure the status (Recover, Clearwater Drops), switch the sleeper out, hit between her guards.',
  },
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
    team: [
      m('maltap'),
      m('newtflick', { moves: ['deluge-beam', 'wisp-bolt', 'fade-out', 'lingering-dread'] }),
    ],
    plan: { archetype: 'stall', keyMoves: [mv('fade-out')], counter: 'Never hit into a guard twice.' },
    intro: 'Quiet now. The tide is listening, and my Kindrels guard while it does.',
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
    team: [
      m('noxfuzz', { moves: ['venom-dose', 'corroding-claw', 'drone-wave', 'blaze-rush'] }),
      m('cowlwhip'),
    ],
    plan: { archetype: 'stall', keyMoves: [mv('venom-dose')], counter: 'Cure the venom early.' },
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
    team: [
      m('mizzlet', { moves: ['drowsy-pollen', 'deluge-beam', 'vortex-lance', 'crushing-hug'] }),
      m('eeriefoal'),
    ],
    plan: { archetype: 'stall', keyMoves: [mv('drowsy-pollen')], counter: 'Wake it or swap it.' },
    intro: 'I only borrow lanterns. And your Kindrel’s waking hours.',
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
  ai: 'strategist',
  // Hazards: the lead scatters shards on your side, then bulky terra bodies grind; every
  // switch and replacement bleeds. Fly over it; Water, Grass and Ice wash terra out.
  team: [
    m('oozeskip', { moves: ['shard-scatter', 'fault-line', 'deluge-beam', 'crushing-hug'] }),
    m('jotquoll'),
    m('fieldbore'),
    m('loamsnout', { form: 'loamhulk' }),
    m('clodskip', { form: 'clodcrater' }),
    m('ridgetusk'),
    m('marblenip', { difficulties: EASY }),
    m('mythroll', { difficulties: HM }),
    m('mudlid'),
  ],
  plan: {
    archetype: 'hazards',
    lead: fam('oozeskip'),
    winCondition: [fam('mudlid')],
    keyMoves: [mv('shard-scatter')],
    counter: 'Switch less, knock the setter out first, and wash the walls with Water, Grass or Ice.',
  },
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
    team: [
      m('onyxcoil', { moves: ['shard-scatter', 'crystal-ray', 'crag-crash', 'steady-breath'] }),
      m('loamsnout', { form: 'loamhulk' }),
    ],
    plan: {
      archetype: 'hazards',
      lead: fam('onyxcoil'),
      keyMoves: [mv('shard-scatter')],
      counter: 'Switch less.',
    },
    intro: 'Every wall down here I propped up myself. Mind the shards on the way in.',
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
    team: [
      m('clodskip', {
        form: 'clodcrater',
        moves: ['fault-line', 'quicksand-trap', 'blaze-rush', 'steady-breath'],
      }),
      m('tuskpup', { form: 'tuskboulder' }),
    ],
    plan: { archetype: 'hazards', keyMoves: [mv('quicksand-trap')], counter: 'Strike before you sink.' },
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
    plan: { archetype: 'hazards', counter: 'Wear the wall down with Water.' },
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
  // Terrain, two at a time: the lead paints a mind field (psychic ×1.3) while a partner strikes,
  // and a silver mist answers status and dragons. Dark ignores psychic; hit the painter first.
  team: [
    m('mesmit', { moves: ['mindfield-weave', 'mind-spike', 'arc-lance', 'dawn-ray'] }),
    m('mittenfold', { moves: ['silver-mist', 'frost-lance', 'dawn-ray', 'radiant-mend'] }),
    m('mindstomp', { moves: ['mind-spike', 'guard-breaker', 'rising-knee', 'hold-fast'] }),
    m('chasmole', {
      form: 'chasmseer',
      moves: ['mind-spike', 'umbral-wave', 'steady-breath', 'mindfield-weave'],
    }),
    m('mythroll', { moves: ['mind-spike', 'crystal-ray', 'steady-breath', 'calm-focus'] }),
    m('tickeen', { difficulties: EASY }),
    m('nebulmoth', { difficulties: HM }),
    m('nectwade'),
    m('jadebud', { form: 'jadefrond' }),
  ],
  plan: {
    archetype: 'terrain',
    lead: fam('mesmit'),
    winCondition: [fam('mindstomp'), fam('chasmole')],
    keyMoves: [mv('mindfield-weave'), mv('silver-mist')],
    counter:
      'Knock out the painter first, bring Dark Kindrels (psychic cannot touch them), wait out five turns.',
  },
  intro: 'Ash, mist or a field of thought: this floor becomes whatever I need. Two at a time.',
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
    team: [
      m('mesmit', { moves: ['mindfield-weave', 'mind-spike', 'arc-lance', 'dawn-ray'] }),
      m('mindstomp'),
    ],
    plan: {
      archetype: 'terrain',
      lead: fam('mesmit'),
      keyMoves: [mv('mindfield-weave')],
      counter: 'Hit the painter first.',
    },
    intro: 'One paints the floor, one strikes from it. Let me show you.',
    after: 'Knock the painter out first, and the striker is just a Kindrel.',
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
    team: [
      m('mittenfold', { moves: ['silver-mist', 'frost-lance', 'dawn-ray', 'radiant-mend'] }),
      m('nimbdip', { form: 'nimbburrow' }),
      m('mizzlet'),
    ],
    plan: {
      archetype: 'terrain',
      lead: fam('mittenfold'),
      keyMoves: [mv('silver-mist')],
      counter: 'A field lasts five turns.',
    },
    intro: 'The floor turns to mist when I ask. I am asking.',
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
    team: [
      m('hailcub'),
      m('micaflit', { moves: ['favouring-wind', 'talon-dive', 'crag-crash', 'hold-fast'] }),
      m('outcrag'),
    ],
    plan: {
      archetype: 'terrain',
      keyMoves: [mv('favouring-wind'), mv('hold-fast')],
      counter: 'Focus one target.',
    },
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
    // The team on Casual and Normal (v0.76 Hard and Master members sit on their own difficulties).
    leaderTeamSize: s.master.team.members.filter((x) => !x.difficulties || x.difficulties.includes('normal'))
      .length,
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
    teaches: 'pivoting: the type a whole swarm fears, and switching out of a bad matchup',
    crest: 'canopy-crest-hive',
  }),
  hall({
    id: h2,
    areaId: 'pyramid-hall',
    master: pyramidMaster,
    juniors: pyramidJuniors,
    identity: 'dragon',
    philosophy: 'Old strength is patient; read the opponent before you strike.',
    teaches: 'set-up sweepers: strike while it boosts; Light walls Dragon moves',
    crest: 'canopy-crest-step',
  }),
  hall({
    id: h3,
    areaId: 'highbough-hall',
    master: highboughMaster,
    juniors: highboughJuniors,
    identity: 'electric',
    philosophy: 'Speed wins storms: strike first, strike often.',
    teaches: 'speed control: Terra ignores Electric, cure paralysis, outlast the wind',
    crest: 'canopy-crest-storm',
  }),
  hall({
    id: h4,
    areaId: 'reefmouth-hall',
    master: reefmouthMaster,
    juniors: reefmouthJuniors,
    philosophy: 'What you cannot see is what beats you.',
    teaches: 'stall and status: cure with Recover, switch the sleeper, hit between guards',
    crest: 'canopy-crest-shade',
  }),
  hall({
    id: h5,
    areaId: 'sinkward-hall',
    master: sinkwardMaster,
    juniors: sinkwardJuniors,
    identity: 'terra',
    philosophy: 'Stand firm and let the opponent tire on you.',
    teaches: 'entry hazards: switch less, fly over the ground, wash walls with Water',
    crest: 'canopy-crest-bedrock',
  }),
  hall({
    id: h6,
    areaId: 'caldera-hall',
    master: calderaMaster,
    juniors: calderaJuniors,
    philosophy: 'The field changes; the plan must change with it.',
    teaches: 'terrain in doubles: hit the painter first; Dark ignores psychic',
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
