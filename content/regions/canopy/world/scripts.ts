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
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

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
  arrival('mossgate', 'Arrival in the region, at the gate village from the hub (the region intro).'),
  arrival('rootfall', 'Arrival in the first hall town.'),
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
    'Take a grapple line from the rack. Hook it where the vines are thick.',
    'You need it for the ladders at Highbough, three routes east.',
  ),
  gift(
    'reefmouth',
    'reefmouth-boatwright',
    'Boatwright',
    'Take a skiff from the rack. Paddle slow and the river is yours.',
    'The reef east of town and the river caves need one.',
  ),
  gift(
    'sinkward',
    'sinkward-lamplighter',
    'Lamplighter',
    'Below the rim the dark is total. Take a lantern from the rack.',
    'The cellar stair by the sinkhole goes down to the dig.',
  ),
  gift(
    'scrubreach',
    'scrubreach-nomad',
    'Nomad',
    'Wide soles for the soft sand. Take a pair from the rack.',
    'Sinkward is west along the road.',
  ),
];

function gift(areaId: string, target: string, speaker: string, ...lines: string[]) {
  return {
    id: `${areaId}-${target}`,
    on: 'interact' as const,
    areaId,
    target,
    region: 'canopy' as RegionId,
    script: [{ cmd: 'say', speaker, lines }] as readonly EventCmd[],
  };
}

const T = townsfolkFor('canopy');
/** Story flags the towns react to (`CN` in `../story/spine.ts`; content may not import it here). */
const COUNCIL_MET = 'canopy-council-met';
const HELP_ASKED = 'canopy-help-asked';
const LOOM_STOPPED = 'canopy-loom-stopped';
const STORY_DONE = 'canopy-story-done';

/**
 * Town services and townsfolk (track ENTRY-canopy): a healer and a shop in every town, and at
 * least six people per town whose lines say where things are, what to do next and what is going
 * on ("The Loom", bible §4.6). Lines that change switch on the region's own story flags.
 */
export const CANOPY_TOWNSFOLK: readonly TownTrigger[] = [
  // ---- Mossgate, the gate village.
  T.folk('mossgate', 'ranger-fenn', 'Ranger Oriel Fenn', {
    flag: COUNCIL_MET,
    before: [
      ['First stop: Rootfall, just east. Its hall uses Bug and Grass types.'],
      ['After that, the council at Highbough wants a word. Mind the roots.'],
    ],
    after: [['The council asked for you? Then Reefmouth, down the river. Go well.']],
  }),
  T.healer(
    'mossgate',
    'mossgate-healer',
    'Healer',
    ['Welcome to the rest house. Let me look after your team.'],
    ['All better. If you ever faint out there, you will wake up here.'],
  ),
  T.shop('mossgate', 'mossgate-shop-clerk', 'Clerk', [
    ['Field Orbs to catch with, Mending Salve for scrapes.', 'Stock up before the trail.'],
  ]),
  T.folk('mossgate', 'mossgate-courier', 'Courier', [
    [
      'The rest house is the one by the gate, with the sign.',
      'The healer there will look after your team for free.',
    ],
    ['Rootfall has its own rest house too, in the east houses.'],
  ]),
  T.folk('mossgate', 'mossgate-kid', 'Kid', {
    flag: LOOM_STOPPED,
    before: [['The birds went quiet. Gran says the big migration is late.', 'Can you find out why?']],
    after: [['The sky is full again! Did you see them go over?']],
  }),
  T.folk('mossgate', 'mossgate-fisher', 'Fisher', [
    ['No Kindrels in this pond, just frogs and me.'],
    [
      'Want to catch some? Fernroot Trail, east of Rootfall.',
      'Walk through the tall ferns and they jump out.',
    ],
  ]),
  T.folk('mossgate', 'mossgate-weaver', 'Weaver', [
    ['We weave our roofs from leaves. Three layers keep the rain out.'],
    ['Mossgate is small, but every traveller to the canopy starts here.'],
  ]),
  T.folk('mossgate', 'mossgate-elder', 'Elder', {
    flag: STORY_DONE,
    before: [
      ['Since the sinkhole fell in at Sinkward, the wild ones act strange.'],
      ['Some grow too big, too fast. It frightens them. It frightens me.'],
    ],
    after: [['The wild ones are calm again. Thank you, traveller.']],
  }),
  T.folk('mossgate', 'mossgate-hiker', 'Hiker', [
    ['Rootfall Hall uses Bug and Grass types.', 'Fire and Air moves hit both of them hard.'],
    ['No Fire or Air? Rock moves still hurt Bug types.'],
  ]),
  T.folk('mossgate', 'mossgate-gardener', 'Gardener', [
    ['Moss grows on everything here, even on slow Kindrels.'],
    ['The giant trees are older than the ruins. Mind the roots.'],
  ]),

  // ---- Rootfall: the first hall town.
  T.healer(
    'rootfall',
    'rootfall-healer',
    'Healer',
    ['Rest house of Rootfall. Bring them in.'],
    ['Good as new. Good luck in the hall.'],
  ),
  T.shop('rootfall', 'rootfall-shop-clerk', 'Clerk', [
    ['Orbs and salves. Take a few spares before the hall.'],
  ]),
  T.folk('rootfall', 'rootfall-elder', 'Elder', [
    [
      'The hall is at the north end of the street.',
      'Its master keeps hives in there. Bug and Grass, all of it.',
    ],
  ]),
  T.folk('rootfall', 'rootfall-hiker', 'Hiker', [
    ['Fernroot Trail is east, along the street.', 'Wild Kindrels hide in the ferns.'],
    ['Catch two or three before the hall. A full team helps.'],
  ]),
  T.folk('rootfall', 'rootfall-student', 'Student', {
    flag: COUNCIL_MET,
    before: [
      ['The Canopy Council meets at Highbough, east past Lianaway.'],
      ['You’ll need a grapple line from the ranger to climb there.'],
    ],
    after: [['The council talked to you? Lucky. They mostly talk to each other.']],
  }),
  T.folk('rootfall', 'rootfall-kid', 'Kid', [
    ['I climbed a root as tall as a house! Then I had to climb down.'],
  ]),
  T.folk('rootfall', 'rootfall-gardener', 'Gardener', {
    flag: LOOM_STOPPED,
    before: [['My seedlings droop and the birds stay away. The forest feels wrong.']],
    after: [['The birds are back in my garden. Whatever you did, thank you.']],
  }),
  T.folk('rootfall', 'rootfall-beekeeper', 'Beekeeper', [
    ['The hall master keeps Bug types like I keep bees.', 'Bring something that burns or flies.'],
  ]),

  // ---- Highbough: the canopy town and its council.
  T.healer(
    'highbough',
    'highbough-healer',
    'Healer',
    ['High up and still tired? Let me help.'],
    ['There. Rested and ready.'],
  ),
  T.shop('highbough', 'highbough-shop-clerk', 'Clerk', [
    ['Canopy Orbs work best in the forest. Salves too.'],
  ]),
  T.folk('highbough', 'highbough-weaver', 'Weaver', {
    flag: COUNCIL_MET,
    before: [
      ['The council sits at the warden lodge, east on the lower walkway.'],
      ['Climb the vine ladder with a grapple line, then walk east.'],
    ],
    after: [['The council sent you to Reefmouth? Take the east deck, along the aqueduct.']],
  }),
  T.folk('highbough', 'highbough-climber', 'Climber', [
    [
      'The hall is on the canopy plaza, right at the top. Electric types.',
      'Terra types are safe from Electric moves, and hit back hard.',
    ],
  ]),
  T.folk('highbough', 'highbough-elder', 'Elder', [
    ['When the migration passes, the whole canopy shakes with wings.', 'This year, nothing.'],
  ]),
  T.folk('highbough', 'highbough-kid', 'Kid', [['I’m not allowed on the top walkway. Yet.']]),
  T.folk('highbough', 'highbough-cook', 'Cook', [
    ['Fruit from the canopy, roots from the floor. Best stew in the region.'],
  ]),
  T.folk('highbough', 'highbough-hiker', 'Hiker', [
    ['Lianaway, west of here, has the Pyramid Hall. Dragon types, old ones.'],
  ]),

  // ---- Reefmouth: the harbour.
  T.healer(
    'reefmouth',
    'reefmouth-healer',
    'Healer',
    ['Salt air, warm beds. Let me see your team.'],
    ['All rested. The river can wait a minute.'],
  ),
  T.shop('reefmouth', 'reefmouth-shop-clerk', 'Clerk', [['Shore Orbs for the reef. Salves for the bumps.']]),
  T.folk('reefmouth', 'reefmouth-fisher', 'Fisher', {
    flag: HELP_ASKED,
    before: [['Hear that hum under the harbour? It started with the sinkhole.']],
    after: [['The north road through the scrub goes to Sinkward. That’s where the hum comes from.']],
  }),
  T.folk('reefmouth', 'reefmouth-netmender', 'Net-mender', [
    ['The hall is up the street, north side.', 'Its master fights with tricks and bad status. Bring tonics.'],
  ]),
  T.folk('reefmouth', 'reefmouth-cook', 'Cook', [['Fish soup, fish pie, fish bread. We have a theme.']]),
  T.folk('reefmouth', 'reefmouth-kid', 'Kid', [
    ['With a skiff you can reach the reef, east of town. Water Kindrels live there!'],
  ]),
  T.folk('reefmouth', 'reefmouth-sailor', 'Sailor', {
    flag: LOOM_STOPPED,
    before: [['The skiff-pullers are scared to swim. Something under the river changes them.']],
    after: [['The river’s quiet now. The crews are swimming again.']],
  }),
  T.folk('reefmouth', 'reefmouth-elder', 'Elder', [
    ['The aqueduct is older than the town. The builders carried water to the pyramid.'],
  ]),

  // ---- Sinkward: the town on the rim.
  T.healer(
    'sinkward',
    'sinkward-healer',
    'Healer',
    ['Back from the rim? Sit, both of you. All of you.'],
    ['Done. Mind the edge on your way out.'],
  ),
  T.shop('sinkward', 'sinkward-shop-clerk', 'Clerk', [['Orbs, salves and tonics for the dark below.']]),
  T.folk('sinkward', 'sinkward-watcher', 'Watcher', [
    ['The ground fell in one night. Half the square went with it.', 'Don’t lean over the edge.'],
  ]),
  T.folk('sinkward', 'sinkward-digger', 'Digger', {
    flag: LOOM_STOPPED,
    before: [['Dr Achterberg is down at the dig. Get a lantern, then take the cellar stair.']],
    after: [['The doctor says the dig is closed for a while. Good.']],
  }),
  T.folk('sinkward', 'sinkward-student', 'Student', [
    ['The hall is east, past the square. Terra types.', 'Water and Grass moves wash them out.'],
  ]),
  T.folk('sinkward', 'sinkward-elder', 'Elder', [
    ['The road north climbs to Frostcap, then the caldera, then Sunspire.'],
  ]),
  T.folk('sinkward', 'sinkward-kid', 'Kid', [['I dropped a stone in the hole. I never heard it land.']]),
  T.folk('sinkward', 'sinkward-herder', 'Herder', {
    flag: LOOM_STOPPED,
    before: [['My herd won’t graze near the rim. They can hear something.']],
    after: [['They’re grazing again. Even the old one.']],
  }),

  // ---- Sunspire: the championship venue.
  T.healer(
    'sunspire',
    'sunspire-healer',
    'Healer',
    ['Big battles ahead. Let me look after them first.'],
    ['Ready. Go and win it.'],
  ),
  T.shop('sunspire', 'sunspire-shop-clerk', 'Clerk', [
    ['Everything a challenger needs: orbs, tonics and charms.'],
  ]),
  T.folk('sunspire', 'sunspire-fan', 'Fan', {
    flag: STORY_DONE,
    before: [['No championship until the canopy settles. Go and see what’s wrong at Sinkward.']],
    after: [['The bracket is open! Talk to the gatekeeper at the arena court.']],
  }),
  T.folk('sunspire', 'sunspire-runner', 'Runner', [
    ['Sixty-four trainers. I carry the water for all of them.'],
  ]),
  T.folk('sunspire', 'sunspire-stoker', 'Stoker', [
    ['The vents keep the plaza warm. The lava tubes run right under us.'],
  ]),
  T.folk('sunspire', 'sunspire-singer', 'Singer', [['I sing the winners in. Win, and you get a song.']]),
  T.folk('sunspire', 'sunspire-elder', 'Elder', [
    ['The builders watched the sun from this spire. Now we watch battles.'],
  ]),
  T.folk('sunspire', 'sunspire-kid', 'Kid', [['When I grow up I’ll battle on that court!']]),

  // ---- Travellers on the routes, with tips.
  T.folk('fernroot-trail', 'fernroot-hiker', 'Hiker', [
    ['Walk through the ferns and wild Kindrels jump out.', 'Weaken one first, then throw an orb.'],
  ]),
  T.folk('broadgrass-savanna', 'savanna-traveller', 'Traveller', [
    ['Rock and Terra types hide in the tall grass here.', 'Lianaway and its pyramid are east.'],
  ]),
  T.folk('lianaway', 'lianaway-hiker', 'Hiker', [
    [
      'The Pyramid Hall is inside the steps, north of the road.',
      'Old Dragon types. Ice and Light moves work well on them.',
    ],
    ['Highbough is east. Get a grapple line in Rootfall first.'],
  ]),
  T.folk('aqueduct-run', 'aqueduct-traveller', 'Traveller', [
    ['The aqueduct leads east to Reefmouth.', 'With a skiff you could reach the far bank.'],
  ]),
  T.folk('reef-shallows', 'reef-beachcomber', 'Beachcomber', [
    [
      'Water Kindrels swim out past the sand. You need a skiff.',
      'The islet has a cave mouth to the river caves.',
    ],
  ]),
  T.folk('scrubreach', 'scrubreach-traveller', 'Traveller', [
    ['Deep sand slows you down. The nomad by the road has treads.'],
    ['Sinkward is west. Reefmouth is back south.'],
  ]),
  T.folk('frostcap-ascent', 'frostcap-climber', 'Climber', [
    ['The rope slopes need a grapple line.', 'Past the summit, the pass runs east to the caldera.'],
  ]),
  T.folk('caldera-rim', 'caldera-walker', 'Walker', [
    ['Stay off the glowing rock. The lava tubes lead to Sunspire,', 'but you need a lantern in there.'],
  ]),
];

/**
 * People the story uses as a hook speak only while their scene can play; these lines cover the
 * rest of the time, so nobody stands silent (track ENTRY-canopy). Each fires only when its scene
 * cannot: the conditions read the scenes' own `-seen` flags.
 */
export const CANOPY_STORY_FOLK: readonly {
  id: string;
  on: 'interact';
  areaId: string;
  target: string;
  region: RegionId;
  when: string;
  script: readonly EventCmd[];
}[] = [
  {
    id: 'highbough-warden-lodge-keeper-after',
    on: 'interact',
    areaId: 'highbough',
    target: 'warden-lodge-keeper',
    region: 'canopy',
    when: 'canopy-council-seen',
    script: lodgeKeeperAfter(),
  },
  {
    id: 'sunspire-venue-gatekeeper-before',
    on: 'interact',
    areaId: 'sunspire',
    target: 'venue-gatekeeper',
    region: 'canopy',
    when: `!${STORY_DONE}`,
    script: [
      {
        cmd: 'say',
        speaker: 'Gatekeeper Ines',
        lines: ['Sign-ups open once the canopy settles.', 'Whatever is wrong at Sinkward, fix that first.'],
      },
    ],
  },
  {
    id: 'sunspire-venue-gatekeeper-after',
    on: 'interact',
    areaId: 'sunspire',
    target: 'venue-gatekeeper',
    region: 'canopy',
    when: 'canopy-handoff-seen',
    script: [
      {
        cmd: 'say',
        speaker: 'Gatekeeper Ines',
        lines: ['Champion! Sunspire will sing about you for a year.'],
      },
    ],
  },
];

/** The lodge keeper after the council (an `if` built with a shorthand `then`, as the town lines do). */
function lodgeKeeperAfter(): EventCmd[] {
  const say = (line: string): EventCmd => ({ cmd: 'say', speaker: 'Lodge keeper', lines: [line] });
  const then = [say('The council is writing you a thank-you. It may take a while.')];
  return [
    {
      cmd: 'if',
      when: LOOM_STOPPED,
      then,
      else: [say('The council asked you to Reefmouth. Take the east deck, along the aqueduct.')],
    },
  ];
}
