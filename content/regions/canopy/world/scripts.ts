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
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import { BIRDS_QUIET_QUEST, CAPSIZER_QUEST, FOSSIL_QUEST, SKETCHER_QUEST, VENT_KEEPER_QUEST } from './quests';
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
const DIG_MET = 'canopy-dig-met';
const LOOM_STOPPED = 'canopy-loom-stopped';
const STORY_DONE = 'canopy-story-done';
/** The crests, in story order (track NPC-REGION): towns react as the player wins them. */
const HIVE = hallWon('canopy-rootfall');
const STEP = hallWon('canopy-pyramid');
const STORM = hallWon('canopy-highbough');
const SHADE = hallWon('canopy-reefmouth');
const BEDROCK = hallWon('canopy-sinkward');
const CALDERA = hallWon('canopy-caldera');

/**
 * Town services and townsfolk (track ENTRY-canopy; track WD-CANOPY moved the healer and the clerk
 * indoors; track NPC-REGION gave every person a name and made many of them react to the crests
 * and the story): a mending house and a store in every town, each with people inside, and at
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
        speaker: 'Visitor Lark',
        lines: react(
          {
            lines: [
              ['Rootfall’s hall is just east. Bug and Grass types.', 'A Fire or Air move makes it easier.'],
              ['No such move yet? Catch a partner on Fernroot Trail.'],
            ],
          },
          { flag: HIVE, emote: '!', lines: [['You got the Hive Crest? I lost there twice!']] },
        ),
      },
      {
        speaker: 'Old Mott',
        lines: [
          ['Every town in the canopy has a mending house like this one.', 'Look for the red roof.'],
          ['The blue roof by the pond is the store.'],
        ],
      },
    ],
  }),
  ...T.store('mossgate', {
    lines: [['Field Orbs to catch with, Mending Salve for scrapes.', 'Stock up before the trail.']],
    folk: [
      {
        speaker: 'Shopper Wynn',
        lines: [['Wear a wild one down first, then focus the orb.', 'At full health they break free.']],
      },
    ],
  }),
  T.folk(storeId('mossgate'), STORE_REGULAR, 'Regular Tobin', [
    ['Carry two or three salves.', 'The wild ones on Fernroot Trail bite back.'],
  ]),
  T.folk(
    'mossgate',
    'mossgate-courier',
    'Courier Dov',
    react(
      {
        lines: [
          ['I run letters between Mossgate and Rootfall.', 'Just follow the trail east. You can’t miss it.'],
        ],
      },
      {
        flag: HIVE,
        emote: '!',
        lines: [['A crest on day one? I’m telling every town on my route.']],
      },
      { flag: COUNCIL_MET, lines: [['The council wrote to you? Their letters are so heavy.']] },
      { flag: STORY_DONE, lines: [['Letters from all over, and all of them say thank you.']] },
    ),
  ),
  T.folk('mossgate', 'mossgate-fisher', 'Fisher Ottoline', [
    ['No Kindrels in this pond, just frogs and me.'],
    ['Want to catch some? Fernroot Trail, east of Rootfall.', 'Walk through the tall ferns.'],
  ]),
  T.folk(
    'mossgate',
    'mossgate-weaver',
    'Weaver Hollis',
    react(
      { lines: [['We weave our roofs from leaves.', 'Three layers keep the rain out.']] },
      { flag: HIVE, lines: [['A crest already. I’ll weave it into a banner for you.']] },
      { flag: COUNCIL_MET, lines: [['The council asked for you? Then the whole canopy is watching.']] },
    ),
  ),
  T.folk(
    'mossgate',
    'mossgate-elder',
    'Elder Ama',
    react(
      {
        lines: [
          ['Since the sinkhole fell in at Sinkward, the wild ones act strange.'],
          ['Some grow too big, too fast. It frightens them. It frightens me.'],
        ],
      },
      { flag: HIVE, lines: [['One crest. Five more halls. The canopy is big, child.']] },
      { flag: LOOM_STOPPED, emote: '!', lines: [['The wild ones are calm again. I felt it this morning.']] },
      { flag: STORY_DONE, lines: [['Go and win at Sunspire. Mossgate will cheer.']] },
    ),
  ),
  T.folk(
    'mossgate',
    'mossgate-hiker',
    'Hiker Bram',
    react(
      {
        lines: [
          ['Rootfall Hall uses Bug and Grass types.', 'Fire and Air moves hit both of them hard.'],
          ['No Fire or Air? Rock moves still hurt Bug types.'],
        ],
      },
      {
        flag: HIVE,
        lines: [['Next is the Pyramid Hall on Lianaway.', 'Old Dragon types. Ice and Light moves help.']],
      },
    ),
  ),
  T.folk('mossgate', 'mossgate-gardener', 'Gardener Sorrel', [
    ['Moss grows on everything here, even on slow Kindrels.'],
    ['The giant trees are older than the ruins. Mind the roots.'],
  ]),

  // ---- Rootfall: the first hall town.
  ...T.mendingHouse('rootfall', {
    greeting: ['Mending house of Rootfall. Bring them in.'],
    farewell: ['Good as new. Good luck in the hall.'],
    folk: [
      {
        speaker: 'Visitor Pell',
        lines: [['The hall master’s Bug and Grass types hate fire.', 'Fire and Air moves hit them hard.']],
      },
      {
        speaker: 'Resident Tansy',
        lines: [
          ['The ranger by the west gate gives out grapple lines.', 'You need one to climb at Highbough.'],
        ],
      },
    ],
  }),
  ...T.store('rootfall', {
    lines: [['Orbs and salves. Take a few spares before the hall.']],
    folk: [
      {
        speaker: 'Shopper Gil',
        lines: [['Clearwater Drops clear poison and sleep.', 'Bug and Grass types love both. Carry some.']],
      },
    ],
  }),
  T.folk(storeId('rootfall'), STORE_REGULAR, 'Regular Noor', [
    ['Lose a battle and you wake in the last mending house you entered.', 'So step inside each new one.'],
  ]),
  T.folk(
    'rootfall',
    'rootfall-elder',
    'Elder Rowan',
    react(
      {
        lines: [
          [
            'The hall is down in the honey meadow, under the root.',
            'Its master keeps hives in there. Bug and Grass.',
          ],
        ],
      },
      {
        flag: HIVE,
        emote: '!',
        lines: [['You beat Briony? The whole street heard the swarm go quiet.']],
      },
      { flag: STORY_DONE, lines: [['The bees fly straight again. So do the birds.']] },
    ),
  ),
  T.folk(
    'rootfall',
    'rootfall-hiker',
    'Hiker Abel',
    react(
      {
        lines: [
          ['Fernroot Trail is east, along the street.', 'Wild Kindrels hide in the ferns.'],
          ['Catch two or three before the hall. A full team helps.'],
        ],
      },
      {
        flag: HIVE,
        lines: [
          ['Past Fernroot is the savanna, then Lianaway.', 'The Pyramid Hall is in the old steps there.'],
        ],
      },
    ),
  ),
  T.folk(
    'rootfall',
    'rootfall-student',
    'Student Ilse',
    react(
      {
        lines: [
          ['The Canopy Council meets at Highbough, east past Lianaway.'],
          ['You’ll need a grapple line from the ranger to climb there.'],
        ],
      },
      { flag: HIVE, lines: [['A crest! Now the council might listen to you.']] },
      { flag: COUNCIL_MET, lines: [['The council talked to you? Lucky. They mostly talk to each other.']] },
    ),
  ),
  T.folk(
    'rootfall',
    'rootfall-kid',
    'Young Bas',
    react(
      { lines: [['I climbed a root as tall as a house! Then I had to climb down.']] },
      { flag: HIVE, emote: '!', lines: [['You beat the bee lady! I want to be you.']] },
    ),
  ),
  T.folk(
    'rootfall',
    'rootfall-gardener',
    'Gardener Odile',
    react(
      { lines: [['My seedlings droop and the birds stay away. The forest feels wrong.']] },
      { flag: HELP_ASKED, lines: [['They say the trouble comes from Sinkward. That’s so far away.']] },
      { flag: LOOM_STOPPED, emote: '♪', lines: [['The birds are back in my garden. Thank you.']] },
    ),
  ),

  // ---- Highbough: the canopy town and its council.
  ...T.mendingHouse('highbough', {
    greeting: ['High up and still tired? Let me help.'],
    farewell: ['There. Rested and ready.'],
    folk: [
      {
        speaker: 'Visitor Nim',
        lines: [['The hall up on the plaza uses Electric types.', 'Terra types shrug off Electric moves.']],
      },
      {
        speaker: 'Resident Hale',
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
        speaker: 'Shopper Mira',
        lines: [['Electric types love to paralyse.', 'Clearwater Drops fix that. Take a few up the ladder.']],
      },
    ],
  }),
  T.folk(storeId('highbough'), STORE_REGULAR, 'Regular Esk', [
    ['Air types are weak to Electric moves.', 'Leave them out of the hall fight.'],
  ]),
  T.folk(
    'highbough',
    'highbough-weaver',
    'Weaver Cassia',
    react(
      {
        lines: [
          ['The council sits at the warden lodge, east on the lower walkway.'],
          ['Climb the vine ladder with a grapple line, then walk east.'],
        ],
      },
      {
        flag: COUNCIL_MET,
        lines: [['The council sent you to Reefmouth?', 'Take the east deck, along the aqueduct.']],
      },
      { flag: STORM, emote: '!', lines: [['I heard the thunder stop. That was you?']] },
    ),
  ),
  T.folk(
    'highbough',
    'highbough-climber',
    'Climber Ash',
    react(
      {
        lines: [
          ['The hall is up on the canopy plaza, by the ladder. Electric types.'],
          ['Terra types are safe from Electric moves, and hit back hard.'],
        ],
      },
      { flag: STORM, lines: [['Storm Crest! Now the east deck. The aqueduct runs to Reefmouth.']] },
    ),
  ),
  T.folk(
    'highbough',
    'highbough-elder',
    'Elder Wystan',
    react(
      { lines: [['When the migration passes, the whole canopy shakes with wings.', 'This year, nothing.']] },
      { flag: HELP_ASKED, lines: [['The river folk asked you for help? Then it’s worse than we thought.']] },
      { flag: LOOM_STOPPED, emote: '!', lines: [['Listen! Wings, all over the canopy. They came back.']] },
    ),
  ),
  T.folk(
    'highbough',
    'highbough-kid',
    'Young Fern',
    react(
      { lines: [['I’m not allowed on the top walkway. Yet.']] },
      { flag: STORM, lines: [['You went up AND won? I’m telling Mum I’m ready too.']] },
    ),
  ),
  T.folk('highbough', 'highbough-hiker', 'Hiker Lune', [
    ['Lianaway, west of here, has the Pyramid Hall. Dragon types, old ones.'],
  ]),

  // ---- Reefmouth: the harbour.
  ...T.mendingHouse('reefmouth', {
    greeting: ['Salt air, warm beds. Let me see your team.'],
    farewell: ['All rested. The river can wait a minute.'],
    folk: [
      {
        speaker: 'Visitor Osk',
        lines: [
          ['The hall master fights with tricks and bad status.', 'Bring Remedy Tonics or Clearwater Drops.'],
        ],
      },
      {
        speaker: 'Resident Marit',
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
        speaker: 'Shopper Dune',
        lines: [['Shore Orbs work best on coasts and in the shallows.', 'Save Canopy Orbs for the forest.']],
      },
    ],
  }),
  T.folk(storeId('reefmouth'), STORE_REGULAR, 'Regular Vann', [
    [
      'The road north runs through the scrub to Sinkward.',
      'Deep sand there. The nomad by the road has treads.',
    ],
  ]),
  T.folk(
    'reefmouth',
    'reefmouth-fisher',
    'Fisher Kell',
    react(
      { lines: [['Hear that hum under the harbour? It started with the sinkhole.']] },
      {
        flag: HELP_ASKED,
        lines: [['The north road through the scrub goes to Sinkward.', 'That’s where the hum comes from.']],
      },
      { flag: LOOM_STOPPED, emote: '!', lines: [['The hum stopped! The fish came back the same night.']] },
    ),
  ),
  T.folk(
    'reefmouth',
    'reefmouth-netmender',
    'Net-mender Sabe',
    react(
      {
        lines: [
          [
            'The hall is on the hill’s east shoulder, by the reef road.',
            'Its master fights with tricks and bad status. Bring tonics.',
          ],
        ],
      },
      { flag: SHADE, lines: [['You saw through the shade’s tricks? Most folk walk out confused.']] },
    ),
  ),
  T.folk(
    'reefmouth',
    'reefmouth-kid',
    'Young Corin',
    react(
      { lines: [['With a skiff you can reach the reef, east of town. Water Kindrels live there!']] },
      { flag: SHADE, emote: '!', lines: [['You beat the harbour shade? Nobody ever sees her coming!']] },
    ),
  ),
  T.folk('reefmouth', 'reefmouth-elder', 'Elder Ottar', [
    ['The aqueduct is older than the town.', 'The builders carried water to the pyramid.'],
  ]),

  // ---- Sinkward: the town on the rim.
  ...T.mendingHouse('sinkward', {
    greeting: ['Back from the rim? Sit, all of you.'],
    farewell: ['Done. Mind the edge on your way out.'],
    folk: [
      {
        speaker: 'Visitor Teo',
        lines: [
          [
            'The hall is on the east lip, by the scrub road. Terra types.',
            'Water and Grass moves wash them out.',
          ],
        ],
      },
      {
        speaker: 'Resident Vera',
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
        speaker: 'Shopper Lisle',
        lines: [['Electric moves do nothing to Terra types.', 'Pick other partners for the hall.']],
      },
    ],
  }),
  T.folk(storeId('sinkward'), STORE_REGULAR, 'Regular Brisk', [
    ['Frostcap is cold and the caldera is hot.', 'Rest here before the road north.'],
  ]),
  T.folk(
    'sinkward',
    'sinkward-watcher',
    'Watcher Grell',
    react(
      {
        lines: [['The ground fell in one night. Half the square went with it.', 'Don’t lean over the edge.']],
      },
      { flag: LOOM_STOPPED, lines: [['No more rumbles from the hole. I might sleep tonight.']] },
    ),
  ),
  T.folk(
    'sinkward',
    'sinkward-digger',
    'Digger Hob',
    react(
      { lines: [['Dr Achterberg is down at the dig.', 'Get a lantern, then take the cellar stair.']] },
      { flag: DIG_MET, lines: [['You met the doctor? She talks to stones more than people.']] },
      { flag: LOOM_STOPPED, lines: [['The doctor says the dig is closed for a while. Good.']] },
    ),
  ),
  T.folk(
    'sinkward',
    'sinkward-kid',
    'Young Tilly',
    react(
      { lines: [['I dropped a stone in the hole. I never heard it land.']] },
      {
        flag: BEDROCK,
        emote: '!',
        lines: [['You beat the hall master? Nobody beats her.', 'I’ll drop a stone for you.']],
      },
    ),
  ),
  T.folk(
    'sinkward',
    'sinkward-herder',
    'Herder Moe',
    react(
      { lines: [['My herd won’t graze near the rim. They can hear something.']] },
      { flag: LOOM_STOPPED, emote: '♪', lines: [['They’re grazing again. Even the old one.']] },
    ),
  ),

  // ---- Sunspire: the championship venue.
  ...T.mendingHouse('sunspire', {
    greeting: ['Big battles ahead. Let me look after them first.'],
    farewell: ['Ready. Go and win it.'],
    folk: [
      {
        speaker: 'Visitor Cato',
        lines: [['The arena court is north, up the plaza.', 'The gatekeeper there signs challengers up.']],
      },
      {
        speaker: 'Resident Sol',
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
        speaker: 'Shopper Rhea',
        lines: [
          [
            'A charm makes one type of move hit a little harder.',
            'Give it to the partner who uses that type.',
          ],
        ],
      },
    ],
  }),
  T.folk(storeId('sunspire'), STORE_REGULAR, 'Regular Dain', [
    ['Carry a Rekindle Spark or two.', 'It gets a fainted partner back on its feet.'],
  ]),
  T.folk(
    'sunspire',
    'sunspire-fan',
    'Fan Lorna',
    react(
      { lines: [['No championship until the canopy settles.', 'Go and see what’s wrong at Sinkward.']] },
      {
        flag: STORY_DONE,
        emote: '!',
        lines: [['The bracket is open!', 'Talk to the gatekeeper at the arena court.']],
      },
    ),
  ),
  T.folk(
    'sunspire',
    'sunspire-runner',
    'Runner Tam',
    react(
      { lines: [['Sixty-four trainers. I carry the water for all of them.']] },
      { flag: CALDERA, lines: [['Six crests? I’ll carry an extra bottle for you.']] },
    ),
  ),
  T.folk('sunspire', 'sunspire-singer', 'Singer Aubade', [
    ['I sing the winners in. Win, and you get a song.'],
  ]),
  T.folk('sunspire', 'sunspire-elder', 'Elder Quen', [
    ['The builders watched the sun from this spire. Now we watch battles.'],
  ]),
  T.folk('sunspire', 'sunspire-kid', 'Young Rafe', [['When I grow up I’ll battle on that court!']]),

  // ---- Homes, a guild room and landmarks (track TOWNLIFE-canopy, `./rooms.ts`).
  T.folk(
    'rootfall-honey-house',
    'honey-wenna',
    'Apiarist Wenna',
    react(
      {
        lines: [
          ['The hall master buys our queens. Half her swarm came from here.'],
          ['Since the quiet, the bees fly crooked. They feel it too.'],
        ],
      },
      { flag: HIVE, lines: [['You beat Briony’s swarm? Our bees are proud. Or dizzy.']] },
      { flag: LOOM_STOPPED, emote: '♪', lines: [['The bees fly straight again. Here, smell the comb.']] },
    ),
  ),
  T.folk('rootfall-honey-house', 'honey-jory', 'Young Jory', [
    ['I’m allowed in the honey house if I don’t touch anything.', 'I touched one thing.'],
  ]),
  T.folk(
    'highbough-carvers-house',
    'carver-oren',
    'Carver Oren',
    react(
      {
        lines: [
          [
            'We copy the builders’ carvings before the vines cover them.',
            'Ysolde does the faces. I do the feet.',
          ],
        ],
      },
      {
        flag: 'canopy-quest-sketcher-done',
        lines: [
          ['Pell’s rubbing is drying by the lamp.', 'A frame strung with threads. Strange thing to carve.'],
        ],
      },
    ),
  ),
  T.folk(
    'reefmouth-boathouse',
    'crewhand-odo',
    'Crewhand Odo',
    react(
      {
        lines: [
          ['Three of our pullers changed in one night. They sleep by the stove now.'],
          ['They won’t look at us. As if they’re ashamed of the new shape.'],
        ],
      },
      { flag: LOOM_STOPPED, emote: '♪', lines: [['The pullers ate this morning. First time in days.']] },
    ),
  ),
  T.folk('reefmouth-boathouse', 'crewhand-lin', 'Crewhand Lin', [
    ['Skiff hulls are reed and pitch. We dry the reeds in here.'],
    ['Mind the slip. It’s deeper than it looks.'],
  ]),
  T.folk(
    'sinkward-dig-office',
    'assistant-wren',
    'Assistant Wren',
    react(
      {
        lines: [
          ['Dr Achterberg is down at the dig. I log the finds.', 'Every find gets a number and a drawing.'],
        ],
      },
      {
        flag: DIG_MET,
        lines: [['The doctor says the thing below is a loom.', 'I gave it four numbers. It is very big.']],
      },
      { flag: LOOM_STOPPED, lines: [['It stopped. I wrote that down too. Twice.']] },
    ),
  ),
  T.folk('sinkward-dig-office', 'assistant-faro', 'Assistant Faro', [
    ['The Ministry surveyors asked for a copy of our log.', 'We said no. They copied it anyway. Politely.'],
  ]),
  T.folk(
    'sunspire-lodge',
    'lodge-warden-sef',
    'Lodge warden Sef',
    react(
      { lines: [['Challengers sleep here before the bracket.', 'Quiet hours after dark. Mostly.']] },
      { flag: STORY_DONE, lines: [['The bracket is open! Get some sleep first. Really.']] },
    ),
  ),
  T.folk(
    'sunspire-lodge',
    'entrant-coralie',
    'Entrant Coralie',
    react(
      { lines: [['I came for the championship. Then the sky went quiet and they shut it.']] },
      { flag: STORY_DONE, emote: '!', lines: [['It’s open! See you in the bracket. Bring your best.']] },
    ),
  ),

  // ---- Travellers on the routes, with tips.
  T.folk('fernroot-trail', 'fernroot-hiker', 'Hiker Tobias', [
    ['Walk through the ferns and wild Kindrels jump out.', 'Weaken one first, then focus an orb.'],
  ]),
  T.folk('broadgrass-savanna', 'savanna-traveller', 'Traveller Suri', [
    ['Rock and Terra types hide in the tall grass here.', 'Lianaway and its pyramid are east.'],
  ]),
  T.folk(
    'lianaway',
    'lianaway-hiker',
    'Hiker Ludo',
    react(
      {
        lines: [
          ['The Pyramid Hall is inside the steps, north of the road.'],
          ['Old Dragon types. Ice and Light moves work well on them.'],
          ['Highbough is east. Get a grapple line in Rootfall first.'],
        ],
      },
      { flag: STEP, lines: [['The Step Crest! Highbough is east. Look up when you get there.']] },
    ),
  ),
  T.folk('aqueduct-run', 'aqueduct-traveller', 'Traveller Mabel', [
    ['The aqueduct leads east to Reefmouth.', 'With a skiff you could reach the far bank.'],
  ]),
  T.folk('reef-shallows', 'reef-beachcomber', 'Beachcomber Kit', [
    ['Water Kindrels swim out past the sand. You need a skiff.', 'The islet has a cave to the river caves.'],
  ]),
  T.folk('scrubreach', 'scrubreach-traveller', 'Traveller Dace', [
    ['Deep sand slows you down. The nomad by the road has treads.'],
    ['Sinkward is west. Reefmouth is back south.'],
  ]),
  T.folk('frostcap-ascent', 'frostcap-climber', 'Climber Yuki', [
    ['The rope slopes need a grapple line.', 'Past the summit, the pass runs east to the caldera.'],
  ]),
  // ---- Things happening on the routes (track TOWNLIFE-canopy): the Loom's marks on the way.
  // The drover's herd will not cross until the Loom stops; then the drover gives thanks.
  T.gift('broadgrass-savanna', 'savanna-drover', 'Drover Kasi', {
    before: react(
      {
        emote: '!',
        lines: [
          ['My herd won’t go east. They reach the river and turn back.'],
          ['Twenty years I’ve driven them. They were never scared of water.'],
        ],
      },
      {
        flag: HELP_ASKED,
        lines: [['They say the hum comes up from Sinkward.', 'My herd heard it before any of us.']],
      },
      {
        flag: LOOM_STOPPED,
        emote: '♪',
        lines: [
          ['They’re crossing! Look at them go!'],
          ['Here, salves from my saddlebag. For whoever fixed it.'],
        ],
      },
    ),
    when: LOOM_STOPPED,
    item: 'deep-salve',
    qty: 3,
    after: [['The herd crossed the river this morning, every last one.']],
  }),
  // A roadside healer at the drovers' camp (owner decision v0.73): heals, never a wake-up point.
  T.healFolk(
    'broadgrass-savanna',
    'savanna-camp-medic',
    'Drovers’ medic Hesper',
    ['Sit by the fire a while. The herd is waiting, so you can too.'],
    ['There, all patched up. Highbough’s mending house is east,', 'past Lianaway. Rootfall’s is back west.'],
  ),
  T.folk(
    'scrubreach',
    'scrubreach-porter',
    'Porter Gus',
    react(
      {
        lines: [
          ['I haul for the university dig. Rope, lamps, crates of notebooks.'],
          ['The Ministry crew left stakes all along this road.', 'One every hundred paces. Numbered.'],
        ],
      },
      { flag: DIG_MET, lines: [['You met the doctor? Tell her the lamp oil is on its way.']] },
      { flag: LOOM_STOPPED, lines: [['The dig is closed for now. I’m hauling cake instead. Better.']] },
    ),
  ),
  T.folk(
    'frostcap-ascent',
    'frostcap-watcher',
    'Snow-watcher Ilka',
    react(
      {
        lines: [
          ['You found my hollow. Sit; the wind can’t reach us in here.'],
          ['The changed ones came up the mountain to hide.', 'Too big for their burrows now, poor things.'],
        ],
      },
      {
        flag: LOOM_STOPPED,
        emote: '!',
        lines: [['The big ones went back down this morning.', 'Calm as new snow.']],
      },
    ),
  ),
  T.folk('caldera-rim', 'caldera-walker', 'Walker Penn', [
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

// NPC-REGION: living NPCs
/**
 * Canopy's living NPCs (track NPC-REGION, `planning/npc-core/HOWTO.md`): gifts in every town
 * (three in Mossgate, the first one; one in Rootfall waits for the Hive Crest), the switching
 * lesson in Mossgate, and the side quest "The bird count". Renamed and reacting townsfolk are
 * edited in place in `CANOPY_TOWNSFOLK` above.
 */
export const CANOPY_GIFT_FOLK: readonly TownTrigger[] = [
  T.gift('mossgate', 'mossgate-herbalist', 'Herbalist Juniper', {
    before: [['New to the canopy? Everyone gets salves from me.', 'The trail bites.']],
    item: 'mending-salve',
    qty: 3,
    after: [['Use a salve between fights.', 'Rest is free at the mending house.']],
  }),
  T.gift('mossgate', 'mossgate-orbmaker', 'Orb-maker Cobb', {
    before: [['I make orbs. Too many orbs. Here, take some.']],
    item: 'field-orb',
    qty: 5,
    after: [['Wear a wild one down before you throw.', 'A tired Kindrel stays in the orb.']],
  }),
  T.gift('mossgate', 'mossgate-tinker', 'Tinker Rook', {
    before: [['This band makes a partner hit harder.', 'I have no use for it. You do.']],
    item: 'weighted-band',
    after: [['Give the band to a partner that hits with its body.', 'Bites, kicks and tackles.']],
  }),
  T.gift('rootfall', 'rootfall-beekeeper', 'Beekeeper Hamm', {
    before: [
      ['The hall master keeps Bug types like I keep bees.', 'Win her crest and I have a gift for you.'],
    ],
    item: 'keen-orb',
    qty: 3,
    after: [['Keen Orbs hold better than plain ones.', 'Save them for a Kindrel you really want.']],
    when: HIVE,
  }),
  T.gift('highbough', 'highbough-cook', 'Cook Saffi', {
    before: [['Climbing to the Electric hall? Paralysis is no joke up there.']],
    item: 'clearwater-drops',
    qty: 3,
    after: [['Fruit from the canopy, roots from the floor.', 'Best stew in the region. And drops.']],
  }),
  T.gift('reefmouth', 'reefmouth-cook', 'Cook Merrow', {
    before: [['Fish soup, fish pie, fish bread. And Shore Orbs.', 'I trade them for fish. Take a few.']],
    item: 'shore-orb',
    qty: 3,
    after: [['Shore Orbs work best on the reef and the river.']],
  }),
  T.gift('sinkward', 'sinkward-elder', 'Elder Brannoch', {
    before: [['The road north climbs to Frostcap, then the caldera.', 'It is long. Take these.']],
    item: 'remedy-tonic',
    qty: 2,
    after: [['Frostcap, the caldera, then Sunspire.', 'Rest here before you go.']],
  }),
  T.gift('sunspire', 'sunspire-stoker', 'Stoker Ida', {
    before: [['The vents keep the plaza warm.', 'Challengers burn out fast here. Take a spark.']],
    item: 'rekindle-spark',
    qty: 2,
    after: [['A spark brings a fainted partner back.', 'Save one for the final.']],
  }),
];

/** The switching lesson: a named coach in the first town (track NPC-REGION). */
export const CANOPY_LESSON_FOLK: readonly TownTrigger[] = [
  T.folk(
    'mossgate',
    'mossgate-coach',
    'Coach Haldis',
    react(
      {
        lines: [
          ['A tip from an old trainer: you can switch partners mid-battle.'],
          ['Losing a bad matchup? Swap in one whose type resists the foe.'],
          ['The new partner takes that turn’s hit.', 'So switch before a big blow, not after.'],
          ['A tired partner rests on the bench, too. Bring it back later.'],
        ],
      },
      {
        flag: HIVE,
        emote: '!',
        lines: [['The Hive Crest! Did you switch out of the bad matchups?'], ['Good. Keep doing it.']],
      },
      { flag: STEP, lines: [['Dragon types hit hard. Switch before they wind up, not after.']] },
    ),
  ),
];

/** The side quest: a bird counter who went out to Fernroot Trail and has not come back. */
export const BIRD_COUNT_QUEST = sideQuest('canopy', {
  id: 'bird-count',
  title: 'The bird count',
  giver: { area: 'rootfall', npc: 'rootfall-birder', speaker: 'Birder Quill' },
  ask: [
    ['The migration is late, so I sent my student to count birds.', 'She went to Fernroot Trail.'],
    ['She hasn’t come back. Could you check on Tamsin for me?'],
  ],
  reminder: [['Tamsin went east, to Fernroot Trail. Please find her.']],
  find: {
    kind: 'talk',
    area: 'fernroot-trail',
    npc: 'fernroot-counter',
    speaker: 'Counter Tamsin',
    lines: [
      ['Oh! Quill sent you? I lost track of time.'],
      ['Tell Quill: no flocks at all. Only three lost birds.', 'Something is very wrong.'],
    ],
    otherwise: react(
      { lines: [['I count birds. Today I counted none.']] },
      { flag: 'canopy-quest-bird-count-done', lines: [['Quill got my count? Good. I’ll keep watching.']] },
      { flag: LOOM_STOPPED, emote: '♪', lines: [['Thousands of them! I lost count. Happily.']] },
    ),
    label: 'Find Quill’s student Tamsin on Fernroot Trail.',
  },
  returnLabel: 'Tell Birder Quill in Rootfall what Tamsin saw.',
  thanks: [['No flocks at all? Then the trouble is big.', 'Thank you for going. Take these.']],
  reward: { item: 'rekindle-spark', qty: 3 },
  after: [['Tamsin keeps counting. I keep hoping.']],
});
/** Every Canopy side quest (track TOWNLIFE-canopy added one per town, `./quests.ts`). */
const QUESTS = [
  BIRD_COUNT_QUEST,
  BIRDS_QUIET_QUEST,
  SKETCHER_QUEST,
  CAPSIZER_QUEST,
  FOSSIL_QUEST,
  VENT_KEEPER_QUEST,
] as const;
export const CANOPY_QUESTS = QUESTS.map((q) => q.quest);
export const CANOPY_QUEST_FOLK: readonly TownTrigger[] = QUESTS.flatMap((q) => q.triggers);
export { CANOPY_TRIAL_TRIGGERS } from './hall-trials';
