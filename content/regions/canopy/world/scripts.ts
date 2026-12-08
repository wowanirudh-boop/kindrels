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
import { storeId } from '../../../_lib/services';
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import { STORE_REGULAR } from './store-regular';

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
 * Town services and townsfolk (track ENTRY-canopy; track WD-CANOPY moved the healer and the clerk
 * indoors): a mending house and a store in every town, each with two people inside, and at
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
  ...T.mendingHouse('mossgate', {
    greeting: ['Welcome in. First day in the canopy? Let me see your team.'],
    farewell: ['All rested. It’s free, every time you come back.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          ['Rootfall’s hall is just east. Bug and Grass types.', 'A Fire or Air move makes it much easier.'],
          ['No such move yet? Catch a partner on Fernroot Trail, past Rootfall.'],
        ],
      },
      {
        speaker: 'Resident',
        lines: [
          ['Every town in the canopy has a mending house like this one.', 'Look for the red roof.'],
          ['The blue roof along the trail is the store.'],
        ],
      },
    ],
  }),
  ...T.store('mossgate', {
    lines: [['Field Orbs to catch with, Mending Salve for scrapes.', 'Stock up before the trail.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Wear a wild one down first, then throw the orb.', 'At full health they break free.']],
      },
    ],
  }),
  T.folk(storeId('mossgate'), STORE_REGULAR, 'Regular', [
    ['Carry two or three salves.', 'The wild ones on Fernroot Trail bite back.'],
  ]),
  T.folk('mossgate', 'mossgate-courier', 'Courier', [
    [
      'The mending house is the red roof right by the gate.',
      'The healer inside looks after your team for free.',
    ],
    ['Rootfall has a red roof too, in the east houses, south of the street.'],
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
  ...T.mendingHouse('rootfall', {
    greeting: ['Mending house of Rootfall. Bring them in.'],
    farewell: ['Good as new. Good luck in the hall.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [['The hall master’s Bug and Grass types hate fire.', 'Fire and Air moves hit them hard.']],
      },
      {
        speaker: 'Resident',
        lines: [
          ['The ranger south of the street gives out grapple lines.', 'You need one to climb at Highbough.'],
        ],
      },
    ],
  }),
  ...T.store('rootfall', {
    lines: [['Orbs and salves. Take a few spares before the hall.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Clearwater Drops clear poison and sleep.', 'Bug and Grass types love both. Carry some.']],
      },
    ],
  }),
  T.folk(storeId('rootfall'), STORE_REGULAR, 'Regular', [
    ['Lose a battle and you wake in the last mending house you entered.', 'So step inside each new one.'],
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
  ...T.mendingHouse('highbough', {
    greeting: ['High up and still tired? Let me help.'],
    farewell: ['There. Rested and ready.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [['The hall up on the plaza uses Electric types.', 'Terra types shrug off Electric moves.']],
      },
      {
        speaker: 'Resident',
        lines: [
          ['The council meets at the warden lodge.', 'Climb the vine ladder, then walk east on the walkway.'],
        ],
      },
    ],
  }),
  ...T.store('highbough', {
    lines: [['Canopy Orbs work best in the forest. Salves too.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Electric types love to paralyse.', 'Clearwater Drops fix that. Take a few up the ladder.']],
      },
    ],
  }),
  T.folk(storeId('highbough'), STORE_REGULAR, 'Regular', [
    ['Air types are weak to Electric moves.', 'Leave them out of the hall fight.'],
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
  ...T.mendingHouse('reefmouth', {
    greeting: ['Salt air, warm beds. Let me see your team.'],
    farewell: ['All rested. The river can wait a minute.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          ['The hall master fights with tricks and bad status.', 'Bring Remedy Tonics or Clearwater Drops.'],
        ],
      },
      {
        speaker: 'Resident',
        lines: [
          ['The boatwright by the water hands out skiffs.', 'The reef east of town is full of Water types.'],
        ],
      },
    ],
  }),
  ...T.store('reefmouth', {
    lines: [['Shore Orbs for the reef. Salves for the bumps.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Shore Orbs work best on coasts and in the shallows.', 'Save Canopy Orbs for the forest.']],
      },
    ],
  }),
  T.folk(storeId('reefmouth'), STORE_REGULAR, 'Regular', [
    [
      'The road north runs through the scrub to Sinkward.',
      'Deep sand there. The nomad by the road has treads.',
    ],
  ]),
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
  ...T.mendingHouse('sinkward', {
    greeting: ['Back from the rim? Sit, all of you.'],
    farewell: ['Done. Mind the edge on your way out.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [['The hall east of the square uses Terra types.', 'Water and Grass moves wash them out.']],
      },
      {
        speaker: 'Resident',
        lines: [
          ['Below the rim it is pitch dark.', 'Get a lantern from the lamplighter before the cellar stair.'],
        ],
      },
    ],
  }),
  ...T.store('sinkward', {
    lines: [['Orbs, salves and tonics for the dark below.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Electric moves do nothing to Terra types.', 'Pick other partners for the hall.']],
      },
    ],
  }),
  T.folk(storeId('sinkward'), STORE_REGULAR, 'Regular', [
    ['Frostcap is cold and the caldera is hot.', 'Rest here before the road north.'],
  ]),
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
  ...T.mendingHouse('sunspire', {
    greeting: ['Big battles ahead. Let me look after them first.'],
    farewell: ['Ready. Go and win it.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [['The arena court is north, up the plaza.', 'The gatekeeper there signs challengers up.']],
      },
      {
        speaker: 'Resident',
        lines: [
          ['The lava tubes run under the plaza.', 'The vent stair in the south-west goes down to them.'],
        ],
      },
    ],
  }),
  ...T.store('sunspire', {
    lines: [['Everything a challenger needs: orbs, tonics and charms.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [
          [
            'A charm makes one type of move hit a little harder.',
            'Give it to the partner who uses that type.',
          ],
        ],
      },
    ],
  }),
  T.folk(storeId('sunspire'), STORE_REGULAR, 'Regular', [
    ['Carry a Rekindle Spark or two.', 'It gets a fainted partner back on its feet.'],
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
