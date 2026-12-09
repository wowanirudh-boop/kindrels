/**
 * Sky Shelf's Hard and Master content (track LEADERS-sky-shelf; owner decision GDD v0.76 §20:
 * Hard and Master are harder, Casual and Normal do not change), on the integrator's `difficulties`
 * contract, which the team builder and region loader read since track DIFFICULTY's milestone 1.
 *
 * 1. **Stronger alternates.** Per leader, one or two non-plan members get a stronger alternate on the
 *    same plan and type: the authored member is tagged `['casual', 'normal']` and the alternate,
 *    listed right after it, `['hard', 'master']`, so every difficulty fields the same team size.
 *    Plan members (lead, win condition, key-move carriers) are never swapped.
 * 2. **Hard- and Master-only route trainers** (`difficulties` on the trainer), three Kindrels each, so
 *    a non-grinding player reaches each hall within 4 levels of the raised ace from content alone:
 *    DIFFICULTY's brief puts Sky Shelf's need before Starstone (12 battles on Hard, 24 on Master,
 *    cumulative), so 11 Hard-and-Master and 12 Master-only trainers stand before Starstone, plus one
 *    more before each hall (two before Wyrmrest) for margin.
 */
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { type Facing, kitted, member, type TrainerPlacement, tid, trainer } from './common';

const NORMAL_SIDE: Difficulty[] = ['casual', 'normal'];
const HARD_SIDE: Difficulty[] = ['hard', 'master'];
const MASTER_ONLY: Difficulty[] = ['master'];

export interface DifficultyAlternate {
  /** The authored member (by family) that Casual and Normal keep. */
  replaces: string;
  /** Its Hard and Master replacement. */
  with: TeamMemberTemplate;
  why: string;
}

/** Stronger alternates per leader. Leaders absent here have none (see STATUS.md). */
export const SKY_SHELF_DIFFICULTY_ALTERNATES: Readonly<Record<string, readonly DifficultyAlternate[]>> = {
  'sky-shelf-master-orla': [
    {
      replaces: 'hailcub',
      with: kitted('rockpika', ['crag-crash', 'crystal-ray', 'rising-knee', 'quick-step']),
      why: 'a single-stage rock wall (BST 499) in place of a stage-1 rock-astra cub (314)',
    },
    {
      replaces: 'heedkit',
      with: kitted('rimspark', ['arc-lance', 'crag-crash', 'gloom-pulse', 'jolt-dash']),
      why: 'a single-stage stone striker (518) in place of a stage-1 astra kit (321)',
    },
  ],
  'sky-shelf-master-ilka': [
    {
      replaces: 'peachflit',
      with: kitted('lindhelm', ['favouring-wind', 'horncrest-charge', 'forge-hammer', 'glacier-glide']),
      why: 'a second wind caller with a dragon-metal body (494) in place of a stage-1 flier (348)',
    },
    {
      replaces: 'folihop',
      with: kitted('rimspark', ['arc-lance', 'crag-crash', 'gloom-pulse', 'jolt-dash']),
      why: 'a priority striker (518) in place of a stage-1 leaf glider (366)',
    },
  ],
  'sky-shelf-master-marit': [
    {
      replaces: 'pyrepray',
      with: kitted('rimspark', ['arc-lance', 'crag-crash', 'ambush-maul', 'jolt-dash']),
      why: 'a storm partner (electric-rock, 518) in place of the fire bug (500) beside the rain caller',
    },
  ],
  'sky-shelf-asc-strand': [
    {
      replaces: 'pebblume',
      with: kitted('pendusk', ['eclipse-rend', 'ambush-maul', 'crushing-hug', 'quick-step']),
      why: 'a forced-evolution dark brawler (attack 136) in place of the astra-light caster',
    },
  ],
  // No champion alternate: the shared champion-of-eight fill and its tests count team entries,
  // not slots, so an in-place alternate would leave the champion one short on every difficulty.
  // The champion already plays its Master game on the adaptive profile.
};

/**
 * The members with the alternates applied: each replaced member is tagged Casual/Normal and its
 * alternate, tagged Hard/Master, follows it. Members without an alternate are unchanged.
 */
export function withDifficultyAlternates(
  trainerId: string,
  members: readonly TeamMemberTemplate[],
): TeamMemberTemplate[] {
  const alts = SKY_SHELF_DIFFICULTY_ALTERNATES[trainerId] ?? [];
  return members.flatMap((m) => {
    const a = alts.find((x) => x.replaces === (m.familyId as string));
    return a
      ? [
          { ...m, difficulties: NORMAL_SIDE },
          { ...a.with, difficulties: HARD_SIDE },
        ]
      : [m];
  });
}

/** The team a difficulty fields (what the builder will do once it reads `difficulties`). */
export function membersOn(members: readonly TeamMemberTemplate[], d: Difficulty): TeamMemberTemplate[] {
  return members.filter((m) => m.difficulties === undefined || m.difficulties.includes(d));
}

interface HardSpec {
  id: string;
  name: string;
  title: string;
  areaId: string;
  at: [number, number, Facing];
  rel: readonly [number, number];
  story: number;
  ai: string;
  /** The hall this trainer prepares the player for. */
  before: string;
  /** The difficulties it exists on (default Hard and Master). */
  only?: Difficulty[];
  members: TeamMemberTemplate[];
  intro: string;
  defeat: string;
}

const HARD_SPECS: readonly HardSpec[] = [
  // Before Starstone (DIFFICULTY's brief: 12 battles on Hard, 24 on Master, cumulative from the
  // region's start): eleven Hard and Master trainers, then twelve Master-only ones.
  {
    id: 'sky-shelf-hard-tethergreen-ansel',
    name: 'Ansel',
    title: 'Arch guard',
    areaId: 'tethergreen',
    at: [19, 4, 'right'],
    rel: [100, 115],
    story: 50,
    ai: 'defensive',
    before: 'starstone-hall',
    members: [member('rillseal'), member('rootbarrow'), member('tenebrit')],
    intro: 'The shelf is steep on the hard road. Show me you can climb it.',
    defeat: 'Good legs. The crest will ask for more.',
  },
  {
    id: 'sky-shelf-hard-tethergreen-brisk',
    name: 'Brisk',
    title: 'Gate runner',
    areaId: 'tethergreen',
    at: [11, 5, 'right'],
    rel: [100, 115],
    story: 53,
    ai: 'aggressor',
    before: 'starstone-hall',
    members: [member('rillseal'), member('umbersnout'), member('usnipede')],
    intro: 'Hard days up here make hard Kindrels. Let us see yours.',
    defeat: 'Yours held. Mine will train harder.',
  },
  {
    id: 'sky-shelf-hard-tethergreen-doria',
    name: 'Doria',
    title: 'Lift hand',
    areaId: 'tethergreen',
    at: [21, 22, 'left'],
    rel: [100, 115],
    story: 59,
    ai: 'strategist',
    before: 'starstone-hall',
    members: [member('rillseal'), member('roastork'), member('rungkin')],
    intro: 'I train where the wind is worst. You found me.',
    defeat: 'You stood in it. Well done.',
  },
  {
    id: 'sky-shelf-hard-anchorrest-emlyn',
    name: 'Emlyn',
    title: 'Warden recruit',
    areaId: 'anchorrest',
    at: [11, 3, 'right'],
    rel: [100, 115],
    story: 62,
    ai: 'attrition',
    before: 'starstone-hall',
    members: [member('frostbur'), member('pendusk'), member('rootbarrow')],
    intro: 'The Wardens send us out on the hard days. This is one.',
    defeat: 'Report me beaten. I will not mind.',
  },
  {
    id: 'sky-shelf-hard-anchorrest-fennel',
    name: 'Fennel',
    title: 'Stone mason',
    areaId: 'anchorrest',
    at: [29, 3, 'left'],
    rel: [100, 115],
    story: 65,
    ai: 'adaptive',
    before: 'starstone-hall',
    members: [member('ponderlet'), member('rillseal'), member('rockpika')],
    intro: 'Every step here is a test. This one is mine.',
    defeat: 'Passed. The next step is higher.',
  },
  {
    id: 'sky-shelf-hard-anchorrest-gaida',
    name: 'Gaida',
    title: 'Crest hopeful',
    areaId: 'anchorrest',
    at: [6, 6, 'right'],
    rel: [100, 115],
    story: 68,
    ai: 'counterSpecialist',
    before: 'starstone-hall',
    members: [member('pugstilt'), member('rungkin'), member('umbersnout')],
    intro: 'Starstone will not go easy on you. Neither will I.',
    defeat: 'Then you are ready for Orla.',
  },
  {
    id: 'sky-shelf-hard-anchorrest-harlan',
    name: 'Harlan',
    title: 'Night watch',
    areaId: 'anchorrest',
    at: [36, 6, 'left'],
    rel: [100, 115],
    story: 71,
    ai: 'disruptor',
    before: 'starstone-hall',
    members: [member('cuspecter'), member('frostbur'), member('umbersnout')],
    intro: 'The stone is cold this morning. Warm up on me.',
    defeat: 'Warm enough now, I think.',
  },
  {
    id: 'sky-shelf-hard-anchorrest-joryann',
    name: 'Jory-Ann',
    title: 'Warden scout',
    areaId: 'anchorrest',
    at: [25, 18, 'left'],
    rel: [100, 115],
    story: 77,
    ai: 'aggressor',
    before: 'starstone-hall',
    members: [member('ponderlet'), member('rungkin'), member('usnipede')],
    intro: 'Hard days up here make hard Kindrels. Let us see yours.',
    defeat: 'Yours held. Mine will train harder.',
  },
  {
    id: 'sky-shelf-hard-meadow-steps-kesten',
    name: 'Kesten',
    title: 'Step climber',
    areaId: 'meadow-steps',
    at: [19, 4, 'right'],
    rel: [100, 115],
    story: 80,
    ai: 'opportunist',
    before: 'starstone-hall',
    members: [member('pugstilt'), member('rockpika'), member('tenebrit')],
    intro: 'No easy walks above the clouds today. Ready?',
    defeat: 'Ready, then. Go on up.',
  },
  {
    id: 'sky-shelf-master-meadow-steps-morwen',
    name: 'Morwen',
    title: 'Meadow ranger',
    areaId: 'meadow-steps',
    at: [31, 6, 'left'],
    rel: [100, 115],
    story: 86,
    ai: 'attrition',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('cuspecter'), member('pugstilt'), member('rootbarrow')],
    intro: 'The Wardens send us out on the hard days. This is one.',
    defeat: 'Report me beaten. I will not mind.',
  },
  {
    // One Kindrel: no three-family team fits the Sky Shelf pool any more (see STATUS).
    id: 'sky-shelf-master-tethergreen-brannoc',
    name: 'Brannoc',
    title: 'Moss keeper',
    areaId: 'tethergreen',
    at: [13, 8, 'down'],
    rel: [100, 115],
    story: 88,
    ai: 'defensive',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('peatsnail')],
    intro: 'One Kindrel, raised slow and steady. That is all the shelf needs from me.',
    defeat: 'Steady was not enough. Go on up.',
  },
  {
    // One Kindrel: no three-family team fits the Sky Shelf pool any more (see STATUS).
    id: 'sky-shelf-master-anchorrest-halden',
    name: 'Halden',
    title: 'Pier lookout',
    areaId: 'anchorrest',
    at: [33, 4, 'left'],
    rel: [100, 115],
    story: 90,
    ai: 'opportunist',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('puddlop')],
    intro: 'I keep one partner on the pier. We watch everything together.',
    defeat: 'We saw that coming and still lost. Fair.',
  },
  {
    // One Kindrel: no three-family team fits the Sky Shelf pool any more (see STATUS).
    id: 'sky-shelf-master-meadow-steps-yarrow',
    name: 'Yarrow',
    title: 'Lone climber',
    areaId: 'meadow-steps',
    at: [24, 4, 'down'],
    rel: [100, 115],
    story: 92,
    ai: 'aggressor',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('plushid')],
    intro: 'I climb alone with one friend. Let us see if that is enough.',
    defeat: 'Not enough today. The crest is yours to try.',
  },
  {
    // One Kindrel: no three-family team fits the Sky Shelf pool any more (see STATUS).
    id: 'sky-shelf-master-tethergreen-ruadh',
    name: 'Ruadh',
    title: 'Bloom tender',
    areaId: 'tethergreen',
    at: [14, 15, 'up'],
    rel: [100, 115],
    story: 94,
    ai: 'defensive',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('pinnabud')],
    intro: 'My partner grew up in this green. It knows every root.',
    defeat: 'Rooted, and still beaten. Well done.',
  },
  {
    // One Kindrel: no three-family team fits the Sky Shelf pool any more (see STATUS).
    id: 'sky-shelf-master-anchorrest-peregrin',
    name: 'Peregrin',
    title: 'Kiln runner',
    areaId: 'anchorrest',
    at: [26, 10, 'right'],
    rel: [100, 115],
    story: 96,
    ai: 'aggressor',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('phosella')],
    intro: 'Hot and sharp, that is how we train down here.',
    defeat: 'Burned out. You earned the climb.',
  },
  {
    // One Kindrel: no three-family team fits the Sky Shelf pool any more (see STATUS).
    id: 'sky-shelf-master-meadow-steps-arwel',
    name: 'Arwel',
    title: 'Wind watcher',
    areaId: 'meadow-steps',
    at: [49, 9, 'left'],
    rel: [100, 115],
    story: 98,
    ai: 'opportunist',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('uplume')],
    intro: 'One flier, one watcher. We read the wind for Orla.',
    defeat: 'The wind turned on us. Tell Orla I sent you.',
  },
  {
    id: 'sky-shelf-master-meadow-steps-nesbit',
    name: 'Nesbit',
    title: 'Herb picker',
    areaId: 'meadow-steps',
    at: [9, 8, 'right'],
    rel: [100, 115],
    story: 89,
    ai: 'adaptive',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('frostbur'), member('ponderlet'), member('revclick')],
    intro: 'Every step here is a test. This one is mine.',
    defeat: 'Passed. The next step is higher.',
  },
  {
    id: 'sky-shelf-master-meadow-steps-orlamay',
    name: 'Orla-May',
    title: 'Cliff walker',
    areaId: 'meadow-steps',
    at: [37, 8, 'left'],
    rel: [100, 115],
    story: 92,
    ai: 'counterSpecialist',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('frostbur'), member('prowlasp'), member('pugstilt')],
    intro: 'Starstone will not go easy on you. Neither will I.',
    defeat: 'Then you are ready for Orla.',
  },
  {
    id: 'sky-shelf-master-lee-scrub-quinlan',
    name: 'Quinlan',
    title: 'Scrub tracker',
    areaId: 'lee-scrub',
    at: [25, 5, 'left'],
    rel: [100, 115],
    story: 98,
    ai: 'defensive',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('cowlwhip'), member('ponderlet'), member('rootbarrow')],
    intro: 'The shelf is steep on the hard road. Show me you can climb it.',
    defeat: 'Good legs. The crest will ask for more.',
  },
  {
    id: 'sky-shelf-master-lee-scrub-ulric',
    name: 'Ulric',
    title: 'Thorn picker',
    areaId: 'lee-scrub',
    at: [27, 10, 'left'],
    rel: [100, 115],
    story: 110,
    ai: 'attrition',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('cowlwhip'), member('revclick'), member('umbersnout')],
    intro: 'The Wardens send us out on the hard days. This is one.',
    defeat: 'Report me beaten. I will not mind.',
  },
  {
    id: 'sky-shelf-master-kiln-atoll-wendel',
    name: 'Wendel',
    title: 'Vent sitter',
    areaId: 'kiln-atoll',
    at: [12, 5, 'right'],
    rel: [100, 115],
    story: 116,
    ai: 'counterSpecialist',
    before: 'starstone-hall',
    only: MASTER_ONLY,
    members: [member('eavehang'), member('pendusk'), member('rillseal')],
    intro: 'Starstone will not go easy on you. Neither will I.',
    defeat: 'Then you are ready for Orla.',
  },
  {
    id: 'sky-shelf-hard-driftmere-maelis',
    name: 'Maelis',
    title: 'Updraft runner',
    areaId: 'driftmere',
    at: [35, 25, 'up'],
    rel: [270, 295],
    story: 240,
    ai: 'opportunist',
    before: 'updraft-hall',
    members: [
      member('rungkin'),
      kitted('cowlwhip', ['umbral-wave', 'gloom-pulse', 'crushing-hug', 'cheap-shot']),
      kitted('oasthatch', ['furnace-breath', 'blaze-rush', 'flare-lash', 'kindle']),
    ],
    intro: 'I run the updraft stairs before the gusts start. Keep pace or step aside.',
    defeat: 'You kept pace. The wind inside is faster.',
  },
  {
    id: 'sky-shelf-hard-frost-sigrun',
    name: 'Sigrun',
    title: 'Ice road guard',
    areaId: 'frostcap-reach',
    at: [45, 8, 'left'],
    rel: [420, 455],
    story: 420,
    ai: 'attrition',
    before: 'mindforge-hall',
    members: [
      kitted('frostbur', ['permafrost-maul', 'timber-fall', 'steady-breath', 'frost-armour']),
      kitted('oasthatch', ['furnace-breath', 'blaze-rush', 'flare-lash', 'kindle']),
      kitted('tenebrit', ['corroding-claw', 'gloom-pulse', 'venom-dose', 'goad']),
    ],
    intro: 'The ice road shuts at dusk for the unready. Show me you are ready.',
    defeat: 'Ready enough. The forge hall measures more carefully.',
  },
  {
    id: 'sky-shelf-hard-undershore-tamsen',
    name: 'Tamsen',
    title: 'Tide warden',
    areaId: 'undershore',
    at: [38, 10, 'left'],
    rel: [560, 615],
    story: 580,
    ai: 'comboSpecialist',
    before: 'twinstep-hall',
    members: [
      kitted('rillseal', ['deluge-beam', 'fin-blade', 'tidal-mend', 'rain-chant']),
      kitted('pugstilt', ['mountain-breaker', 'crag-crash', 'guard-breaker', 'quick-step']),
      kitted('revclick', ['arc-lance', 'drone-wave', 'jolt-dash', 'numbing-pulse']),
    ],
    intro: 'The tide and the storm pair up down here. So do I, with whoever I find.',
    defeat: 'You broke the pair. Marit will try twice as hard.',
  },
  {
    id: 'sky-shelf-hard-shatter-ingram',
    name: 'Ingram',
    title: 'Fragment keeper',
    areaId: 'shattered-isle',
    at: [46, 24, 'left'],
    rel: [720, 755],
    story: 750,
    ai: 'counterSpecialist',
    before: 'wyrmrest-hall',
    members: [
      kitted('jotquoll', ['pulsar-burst', 'bedrock-pulse', 'jagged-ground', 'quick-step']),
      kitted('revclick', ['arc-lance', 'drone-wave', 'jolt-dash', 'numbing-pulse']),
      kitted('eavehang', ['ambush-maul', 'echo-burst', 'cheap-shot', 'steady-breath']),
    ],
    intro: 'Each fragment of this isle has a keeper. This one is mine.',
    defeat: 'Keep going. The next fragment has a dragon on it.',
  },
  {
    id: 'sky-shelf-hard-shatter-oriel',
    name: 'Oriel',
    title: 'Wyrm scout',
    areaId: 'shattered-isle',
    at: [8, 23, 'right'],
    rel: [730, 758],
    story: 770,
    ai: 'adaptive',
    before: 'wyrmrest-hall',
    members: [
      kitted('pendusk', ['eclipse-rend', 'ambush-maul', 'crushing-hug', 'quick-step']),
      kitted('rivglim', ['dawn-ray', 'magnetic-lance', 'mind-spike', 'radiant-mend'], { form: 'rivlantern' }),
      kitted('fifecada', ['drone-wave', 'husk-breaker', 'echo-burst', 'swarm-signal']),
    ],
    intro: 'I scout for Wyn on the hard days. Today is one.',
    defeat: 'I will tell Wyn you are coming. He will not go easy.',
  },
];

/** The Hard- and Master-only route trainers (staged: not collected by the region loader yet). */
export const SKY_SHELF_HARD_ROUTE_DEFS: readonly TrainerDef[] = HARD_SPECS.map((s) => ({
  ...trainer({
    id: s.id,
    name: s.name,
    title: s.title,
    role: 'route',
    relLevel: s.rel as [number, number],
    storyPos: s.story,
    aiProfile: s.ai,
    members: s.members,
    intro: s.intro,
    defeat: s.defeat,
  }),
  difficulties: s.only ?? HARD_SIDE,
}));

/** Where they stand (staged with them). */
export const SKY_SHELF_HARD_ROUTE_SPOTS: readonly TrainerPlacement[] = HARD_SPECS.map((s) => ({
  trainerId: tid(s.id),
  areaId: s.areaId as TrainerPlacement['areaId'],
  x: s.at[0],
  y: s.at[1],
  facing: s.at[2],
}));

/** Which hall each Hard-only trainer prepares the player for. */
export const SKY_SHELF_HARD_ROUTE_HALL: Readonly<Record<string, string>> = Object.fromEntries(
  HARD_SPECS.map((s) => [s.id, s.before]),
);
