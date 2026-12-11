/**
 * First Wilds script hooks (track R8): named and empty. The story bible (track T12b) fills
 * them; nothing here writes dialogue. Each hook is an `enterArea` trigger with no script, so
 * the story track can drop its commands in without touching the maps. The list is also in
 * `NOTES.md`.
 *
 * Content may import only contracts, so the trigger shape mirrors the script engine's
 * `TriggerDef` for `enterArea` triggers.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import { FIRST_WILDS_ROUTE_BEATS } from './beats';
import { TOWNLIFE_QUEST_FOLK, TOWNLIFE_QUESTS } from './quests';

// The hall trials (track LEADERS-first-wilds): re-exported so the region loader picks them up.
export { FIRST_WILDS_HALL_TRIALS } from './hall-trials';

export interface EnterAreaHook {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId | 'hub';
  /** What the story track puts here. */
  purpose: string;
  script: readonly EventCmd[];
}

const hook = (id: string, areaId: string, purpose: string): EnterAreaHook => ({
  id: `first-wilds-${id}`,
  on: 'enterArea',
  areaId,
  region: 'first-wilds',
  purpose,
  script: [],
});

export const FIRST_WILDS_HOOKS: readonly EnterAreaHook[] = [
  hook('arrive-emberroot', 'emberroot', 'region arrival: the first view of the continent'),
  hook('arrive-stonecircle', 'stonecircle', 'town arrival: the crossroads'),
  hook('arrive-mirror-lake', 'mirror-lake', 'town arrival: the glacier-lake town'),
  hook('arrive-reedmouth', 'reedmouth', 'town arrival: the estuary town'),
  hook('arrive-rootgather', 'rootgather', 'town arrival: the forest village'),
  hook('site-first-nest', 'first-nest', 'faction location: the nest the global factions fight over'),
  hook('site-origin-tree', 'origin-tree', 'faction location: the full reveal of the global factions'),
  hook('clue-fossil-cliffs', 'fossil-cliffs', 'the clue site: what the fossils say about the first Kindrels'),
  hook('venue-world-arena', 'world-arena', 'the championship venue: arrival at the global championship'),
];

/*
 * The region intro (track ENTRY-first-wilds): on the first entry into Wayhearth, the gate
 * village, a short title card, then the gate warden walks up and says, in five short boxes,
 * what the Wilds are like, the trouble now, where the mending house is, where the first hall is and
 * what to bring, and the first goal. It runs once: `first-wilds-intro-seen` is set at its end.
 * It reads no story flag, so it plays however the player got here. The story track's region
 * arrival (Steward Brae, at Emberroot) plays next door, as before.
 */
export const FIRST_WILDS_INTRO_FLAG = 'first-wilds-intro-seen';

/** The greeter: the gate warden of Wayhearth. */
export const FIRST_WILDS_GREETER = 'wayhearth-gate-warden';

const GREETER_NAME = 'Gate warden Odile';

/** The greeter's boxes in the intro: at most two short lines each. */
export const FIRST_WILDS_INTRO_BOXES: readonly (readonly string[])[] = [
  ['Welcome to the First Wilds! I’m Odile. I keep the gate.', 'This is Wayhearth, the first village inside.'],
  ['Fire hills, ice, red desert and giant trees.', 'Kindrels began here. The oldest kinds still live wild.'],
  [
    'But we have trouble. Iron Fleet ships landed four days ago.',
    'Their crews marched inland, toward the First Nest.',
  ],
  [
    'Tired Kindrels? The red roof by the gate is our mending house.',
    'The healer inside rests them free, any time.',
  ],
  [
    'The first hall is in Emberroot, next door to the east.',
    'It trains Fire. Bring Water, Terra or Rock types.',
  ],
];

/** The first goal, said last, and the area it names. */
export const FIRST_WILDS_FIRST_GOAL: readonly string[] = [
  'Head east to Emberroot. The Order’s Steward meets every visitor there.',
  'Then try the hall. Good luck!',
];

/** An `enterArea` trigger in the script engine's shape, with its guard. */
export interface IntroTrigger {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId;
  when: string;
  script: readonly EventCmd[];
}

const greet = (lines: readonly string[]): EventCmd => ({
  cmd: 'say',
  speaker: GREETER_NAME,
  lines: [...lines],
});

/** The intro's commands (a shorthand `then` below, as the story scripts build an `if`). */
const then: EventCmd[] = [
  { cmd: 'fade', to: 'out', ms: 300 },
  { cmd: 'say', lines: ['THE FIRST WILDS'] },
  { cmd: 'say', lines: ['The oldest land in the world, where every Kindrel began.'] },
  { cmd: 'fade', to: 'in', ms: 600 },
  { cmd: 'face', actor: 'player', dir: 'right' },
  { cmd: 'emote', actor: FIRST_WILDS_GREETER, emote: 'exclaim' },
  { cmd: 'moveActor', actor: FIRST_WILDS_GREETER, path: ['down', 'down', 'down', 'left', 'left'] },
  { cmd: 'face', actor: FIRST_WILDS_GREETER, dir: 'left' },
  ...FIRST_WILDS_INTRO_BOXES.map(greet),
  greet(FIRST_WILDS_FIRST_GOAL),
  { cmd: 'moveActor', actor: FIRST_WILDS_GREETER, path: ['right', 'right', 'up', 'up', 'up'] },
  { cmd: 'face', actor: FIRST_WILDS_GREETER, dir: 'down' },
  { cmd: 'setFlag', flag: FIRST_WILDS_INTRO_FLAG },
];

export const FIRST_WILDS_INTRO: IntroTrigger = {
  id: 'first-wilds-region-intro',
  on: 'enterArea',
  areaId: 'wayhearth',
  region: 'first-wilds',
  when: `!${FIRST_WILDS_INTRO_FLAG}`,
  script: [{ cmd: 'if', when: `!${FIRST_WILDS_INTRO_FLAG}`, then }],
};

/*
 * Town services and townsfolk (track TOWNS): each district's healer, shop clerk and the people
 * who live and work there, as `interact` triggers. The healer and the clerk work inside the
 * town's mending house (red roof) and store (blue roof) (track WD-first-wilds). Lines that change with the story read only
 * First Wilds' own flags (`story/spine.ts`, `FW`), and never name what the player has not seen.
 */
const T = townsfolkFor('first-wilds');

const NEST_HELD = 'first-wilds-nest-held';
const ALLIANCE = 'first-wilds-alliance';
const STORY_DONE = 'first-wilds-story-done';
const FOSSILS_READ = 'first-wilds-fossils-read';
const ROOTSTOCK_FOUND = 'first-wilds-rootstock-found';
/** The five crests (track NPC-REGION): the flag each won hall sets, in story order. */
const CREST = {
  emberroot: hallWon('first-wilds-emberroot'),
  stonecircle: hallWon('first-wilds-stonecircle'),
  mirrorLake: hallWon('first-wilds-mirror-lake'),
  reedmouth: hallWon('first-wilds-reedmouth'),
  rootgather: hallWon('first-wilds-rootgather'),
} as const;

export const FIRST_WILDS_TOWNSFOLK: readonly TownTrigger[] = [
  // Wayhearth: the gate village (track ENTRY-first-wilds). No hall; every line points somewhere.
  ...T.mendingHouse('wayhearth', {
    healer: 'Healer Agnes',
    greeting: ['Welcome in! Long trip from the gate?', 'Let me see your Kindrels.'],
    farewell: ['All rested. Come back whenever they’re tired. It’s free.'],
    folk: [
      {
        speaker: 'Singed visitor',
        lines: react(
          {
            lines: [
              [
                'Emberroot Hall trains Fire. Its team burns you slowly.',
                'A Remedy Tonic heals and clears a burn.',
              ],
            ],
          },
          {
            flag: CREST.emberroot,
            emote: '!',
            lines: [
              [
                'You beat Elder Imre? And you’re not even singed!',
                'Teach me your secret. Later. I need a rest.',
              ],
            ],
          },
        ),
      },
      {
        speaker: 'Healer’s nephew',
        lines: [['My aunt has rested Kindrels here for thirty years.', 'She has never once charged a coin.']],
      },
    ],
  }),
  ...T.store('wayhearth', {
    lines: [
      ['Orbs, salves and charms. Stock up here.', 'Emberroot sells the same, but my prices are friendlier.'],
      ['Ember Orbs catch better in hot country like ours.', 'Take a few for Cinderfall Road.'],
    ],
    folk: [
      {
        speaker: 'Orb collector',
        lines: [
          [
            'Wear a wild Kindrel down before you focus an orb.',
            'A Lull Orb works best once it’s asleep or burned.',
          ],
        ],
      },
    ],
  }),
  T.folk('wayhearth', FIRST_WILDS_GREETER, GREETER_NAME, {
    flag: NEST_HELD,
    before: [
      ['The red roof right by the gate is the mending house.', 'The blue roof past the bridge is the store.'],
      ['Emberroot is next door, east. Its hall trains Fire.', 'Water, Terra or Rock types do well there.'],
      [
        'Wild Kindrels live on Cinderfall Road, past Emberroot.',
        'Walk through the dark ash scrub to meet them.',
      ],
    ],
    after: [
      [
        'Word came down: the nest is safe again. Thank you.',
        'The hall in Emberroot still waits, if you haven’t been.',
      ],
      ['The mending house is the red roof by the gate. Rest whenever you need.'],
    ],
  }),
  T.folk(
    'wayhearth',
    'wayhearth-porter',
    'Porter',
    react(
      {
        lines: [
          ['Rest at the mending house as often as you like. It’s free.'],
          ['If your team falls in battle, you wake up', 'in the last mending house you visited.'],
        ],
      },
      {
        flag: CREST.emberroot,
        emote: '!',
        lines: [
          ['Is that Elder Imre’s crest on your bag?', 'I carried his luggage once. Heavy man, kind man.'],
        ],
      },
      {
        flag: NEST_HELD,
        lines: [['Fleet crates going back to the ships now.', 'I charge them double. They pay.']],
      },
      {
        flag: STORY_DONE,
        lines: [['University trunks, all day long.', 'My back hurts. My purse is happy.']],
      },
    ),
  ),
  T.folk(
    'wayhearth',
    'wayhearth-order-runner',
    'Order runner',
    react(
      {
        lines: [
          [
            'I run messages for the Order. We keep the Wilds safe.',
            'Our Steward is in Emberroot. She meets every visitor.',
          ],
          ['Be polite to her. She has had a hard week with the fleet.'],
        ],
      },
      {
        flag: CREST.emberroot,
        lines: [['I ran your crest news to the Steward.', 'She said “good”. From her, that’s a parade.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          [
            'The Steward says the Wilds are shared with your university now.',
            'I run twice as many messages. Worth it.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'wayhearth',
    'wayhearth-kid',
    'Kid Pip',
    react(
      {
        lines: [
          [
            'Gran says Kindrels lived in the Wilds before people had names.',
            'She says it like she remembers.',
          ],
          [
            'The vent in the plaza is the village hearth. It never goes out.',
            'That’s why we’re called Wayhearth!',
          ],
        ],
      },
      {
        flag: CREST.emberroot,
        emote: '!',
        lines: [['You got a crest from Elder Imre?!', 'Go show Gran. She’s down by the pools.']],
      },
      {
        flag: NEST_HELD,
        lines: [['The nest is safe! Gran cried a bit.', 'She says it’s the ash. It isn’t.']],
      },
    ),
  ),
  T.folk(
    'wayhearth',
    'wayhearth-hall-fan',
    'Hall fan',
    react(
      {
        lines: [
          [
            'Emberroot Hall is the first hall. Elder Imre Vaskel trains Fire.',
            'His team burns you slowly. Bring salves.',
          ],
          ['Water, Terra and Rock types hit Fire hard.', 'Grass, Ice, Bug and Metal types will struggle.'],
        ],
      },
      {
        flag: CREST.emberroot,
        emote: '!',
        lines: [
          ['The Kindling Crest! You actually did it!', 'Next is Stonecircle. Elder Halma trains Terra.'],
        ],
      },
      {
        flag: CREST.stonecircle,
        lines: [['Two crests! I keep a list of every winner.', 'You’re on it twice now.']],
      },
      {
        flag: CREST.rootgather,
        emote: '♪',
        lines: [['All five crests! The World Arena waits.', 'I’m saving up for a seat.']],
      },
    ),
  ),
  T.folk(
    'wayhearth',
    'wayhearth-lookout',
    'Lookout',
    react(
      {
        lines: [
          [
            'Grey ships came round the cape four days ago. The Iron Fleet.',
            'Their crews marched past us without a word.',
          ],
          [
            'They took the cliff road to the First Nest, where young Kindrels hatch.',
            'The Order is worried sick.',
          ],
        ],
      },
      {
        flag: CREST.emberroot,
        lines: [['A crest already? Good.', 'The fleet won’t like a strong visitor on the road.']],
      },
      {
        flag: NEST_HELD,
        lines: [
          ['The fleet’s crews left the nest. The hatchlings are safe.', 'I still watch the road. Old habit.'],
        ],
      },
    ),
  ),
  T.folk(
    'wayhearth',
    'wayhearth-catcher',
    'Catcher',
    react(
      {
        lines: [
          [
            'No wild Kindrels in the village. Too much foot traffic.',
            'Try Cinderfall Road, east of Emberroot.',
          ],
          ['Walk through the dark ash scrub and they’ll find you.', 'Bring orbs. The shop here has plenty.'],
        ],
      },
      {
        flag: CREST.emberroot,
        lines: [
          ['With a crest, the wild ones respect you more.', 'Try the plain past Cinderfall Road next.'],
        ],
      },
    ),
  ),
  T.folk(
    'wayhearth',
    'wayhearth-traveller',
    'Traveller Sol',
    react(
      {
        lines: [
          [
            'On Cinderfall Road there’s a cairn with a rope line in it. Take it.',
            'It lets you climb the old rope-holds.',
          ],
          [
            'The road east goes Emberroot, Cinderfall Road, then the plains.',
            'Stonecircle sits where every road meets.',
          ],
        ],
      },
      {
        flag: CREST.emberroot,
        lines: [['Got your first crest? Then on to Stonecircle.', 'Every road meets there. Mine too.']],
      },
    ),
  ),

  // Emberroot: the gate town on the badlands.
  ...T.mendingHouse('emberroot', {
    healer: 'Healer Brannoch',
    greeting: ['Ash in the lungs, ash in the fur.', 'Let me see your Kindrels.'],
    farewell: ['There. Warm through, like a stone left by the vent.'],
    folk: [
      {
        speaker: 'Twice-beaten visitor',
        lines: react(
          {
            lines: [
              [
                'I lost to Elder Imre twice. Burns, every time.',
                'Next time: Water, Terra or Rock, and Remedy Tonics.',
              ],
            ],
          },
          {
            flag: CREST.emberroot,
            emote: '!',
            lines: [['You beat him first try? Don’t tell me how.', 'No, do. Please.']],
          },
        ),
      },
      {
        speaker: 'Ash sweeper',
        lines: [
          [
            'Cinderfall Road is east. Check the cairn by the road.',
            'The grapple line in it opens the climbs north.',
          ],
        ],
      },
    ],
  }),
  ...T.store('emberroot', {
    lines: {
      flag: STORY_DONE,
      before: [
        ['Orbs, salves, charms. The fleet bought half my stock.', 'I kept the half they didn’t understand.'],
        ['Remedy Tonics sell fastest here. The hall burns.'],
      ],
      after: [
        [
          'University folk want field notebooks. I sell orbs.',
          'I sell notebooks now too. Don’t tell the Steward.',
        ],
        ['Remedy Tonics still sell fastest. The hall still burns.'],
      ],
    },
    folk: [
      {
        speaker: 'Ember Orb fan',
        lines: [['Ember Orbs are tuned for hot lands.', 'Out on the ash road they beat a plain orb.']],
      },
    ],
  }),
  T.folk(
    'emberroot',
    'emberroot-keeper',
    'Emberroot keeper',
    react(
      {
        lines: [
          [
            'You came in on the fleet’s charts. So did the fleet, four days ago.',
            'Their crews marched up the cliff road.',
          ],
          ['The Steward met you at the gate, I hear. She meets everyone at the gate.'],
        ],
      },
      {
        flag: CREST.emberroot,
        emote: '!',
        lines: [
          ['Imre gave you the Kindling Crest? He’s picky.', 'The town will talk of nothing else tonight.'],
        ],
      },
      {
        flag: NEST_HELD,
        lines: [
          [
            'Word came down: the nest holds, and the shells are back.',
            'The Order won’t say thank you. I will. Thank you.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'emberroot',
    'ember-wayfarer',
    'Wayfarer',
    react(
      {
        lines: [
          [
            'Cinderfall Road runs east from here, all ash and old fire.',
            'Walk it at a steady pace. The vents breathe on their own clock.',
          ],
          [
            'I mark the trail for whoever comes after.',
            'Lately that’s been fleet crews. They step on every vent.',
          ],
        ],
      },
      {
        flag: NEST_HELD,
        lines: [
          ['No fleet boots on my trail this week.', 'Just yours, and the Kindrels’. Much better company.'],
        ],
      },
    ),
  ),
  T.folk(
    'emberroot',
    'emberroot-order-warden',
    'Warden Breck',
    react(
      {
        lines: [
          [
            'Order warden, Emberroot post. The hall is open to challengers.',
            'Elder Imre Vaskel has kept its fire lit for sixty years.',
          ],
          ['The Steward’s orders are short: watch the visitors, and watch the fleet closer.'],
        ],
      },
      {
        flag: CREST.emberroot,
        lines: [['A visitor with our crest. That’s new.', 'I’ll watch you a little less closely now.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          [
            'The Steward says the Wilds are a shared reserve now.',
            'So I’m to help visitors, not watch them. I’m learning.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'emberroot',
    'emberroot-ash-kid',
    'Ash kid Rowan',
    react(
      {
        lines: [
          ['The vents hum when a Kindrel hatches up at the nest. Gran says so.', 'I listen every night.'],
          ['Fleet folk asked me the way to the cliff road. I pointed. Was that wrong?'],
        ],
      },
      {
        flag: CREST.emberroot,
        emote: '!',
        lines: [['You beat the elder! He gave me a sweet once.', 'Did he give you a sweet? He should.']],
      },
      {
        flag: NEST_HELD,
        emote: '♪',
        lines: [
          ['The vents hummed all night! A whole clutch hatched up at the nest.', 'I told you I listen.'],
        ],
      },
    ),
  ),
  T.folk('emberroot', 'emberroot-vent-forager', 'Vent forager', [
    ['Ash scrub grows back greener after every eruption. Fire feeds the roots here.'],
    [
      'That’s the town’s name, you know. The old fire under, the roots on top.',
      'Mind the lava lookout. Admire it, don’t touch it.',
    ],
  ]),

  // Stonecircle: the crossroads of the plains, and the alliance's camp.
  ...T.mendingHouse('stonecircle', {
    healer: 'Healer Maud',
    greeting: [
      'Every road in the Wilds crosses here,',
      'and every traveller limps in tired. Let me see them.',
    ],
    farewell: ['Rested and ready. The stones will wait for you.'],
    folk: [
      {
        speaker: 'Plains visitor',
        lines: [
          ['Elder Halma Grist trains Terra in the circle hall.', 'Water, Grass and Ice types do well there.'],
        ],
      },
      {
        speaker: 'Stonecircle local',
        lines: [
          [
            'The ferrywright outside has a reed skiff for the water.',
            'The sand trader has dune treads for the desert.',
          ],
        ],
      },
    ],
  }),
  ...T.store('stonecircle', {
    lines: {
      flag: ALLIANCE,
      before: [
        [
          'Orbs, salves, charms. The carts come in from all four roads.',
          'Lately the fleet buys more than they bring.',
        ],
        ['Meadow Orbs suit the open grass around here.'],
      ],
      after: [
        ['Business is good since the camp went up.', 'The soup is bad, but business is good.'],
        ['Meadow Orbs suit the open grass around here.'],
      ],
    },
    folk: [
      {
        speaker: 'Desert-bound shopper',
        lines: [
          ['Going south to the red desert? Dune Orbs catch best', 'in dry country. I always carry a few.'],
        ],
      },
    ],
  }),
  T.folk(
    'stonecircle',
    'stonecircle-keeper',
    'Stonecircle keeper',
    react(
      {
        lines: [
          [
            'Stonecircle has always been where roads meet. Even before roads.',
            'The fleet’s charts mark our camp ground. Nobody asked us.',
          ],
        ],
      },
      {
        flag: ALLIANCE,
        lines: [
          [
            'Every faction round one fire, in my circle.',
            'The stones have seen stranger. Not much stranger.',
          ],
        ],
      },
      {
        flag: CREST.stonecircle,
        emote: '!',
        lines: [['Halma gave you the Standing Crest?', 'Then the stones will remember your name.']],
      },
    ),
  ),
  T.folk('stonecircle', 'ferrywright', 'Ferrywright', [
    ['A reed skiff for the estuary. Light enough to carry, steady enough to cross.'],
    [
      'Reedmouth lost its boats to the fleet. Mine were too small for them to bother with.',
      'Small has its uses.',
    ],
  ]),
  T.folk('stonecircle', 'sand-trader', 'Sand trader', [
    ['Dune treads. Strap them on and the deep sand south of here holds you up.'],
    [
      'The red rock road is old. The fleet’s survey carts sank to the axles.',
      'I sold them treads. Then I sold them more treads.',
    ],
  ]),
  T.folk(
    'stonecircle',
    'stonecircle-camp-forager',
    'Leek forager',
    react(
      {
        lines: [
          ['The old camp ground sits empty most years.', 'Fires in the ring only, the Steward says.'],
          ['I gather wild leeks out here. Somebody always turns up hungry.'],
        ],
      },
      {
        flag: ALLIANCE,
        lines: [
          [
            'I bring leeks for the camp soup. The cook ruins them anyway.',
            'Nicest person in the camp, mind.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'stonecircle',
    'stonecircle-stone-warden',
    'Stone warden',
    react(
      {
        lines: [
          ['Order warden. I keep the circle’s stones upright and its story straight.'],
          [
            'Elder Halma Grist says every battle among the stones is remembered.',
            'So make yours a good one.',
          ],
        ],
      },
      {
        flag: CREST.stonecircle,
        emote: '!',
        lines: [['Your battle with Halma is cut into the north stone.', 'Small letters. It’s a busy stone.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          [
            'The Steward has opened the Wilds to your university.',
            'Walk softly in the circle. The stones are listening.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'stonecircle',
    'stonecircle-plains-herder',
    'Herder',
    react(
      {
        lines: [
          ['The grass out here is older than any town.', 'The Kindrels graze it short and move on.'],
          [
            'The fleet’s carts cut ruts across the old grazing.',
            'The grass will forgive them. It takes a few seasons.',
          ],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [['The ruts are greening over already.', 'The grass forgives faster than I do.']],
      },
    ),
  ),

  // Mirror Lake: the glacier-lake town.
  ...T.mendingHouse('mirror-lake', {
    healer: 'Healer Sigrid',
    greeting: ['Cold hands, warm Kindrels. That’s the rule by the lake.', 'Let me see to them.'],
    farewell: ['All well. The lake will show you looking better already.'],
    folk: [
      {
        speaker: 'Frostbitten visitor',
        lines: [
          [
            'Elder Ylva Morrow trains Ice. Bring Fire, Fighting,',
            'Rock or Metal. Grass and Air types freeze fast.',
          ],
        ],
      },
      {
        speaker: 'Lakeside local',
        lines: [['The lampwright outside has a glow lantern.', 'Take it before you go into any dark cave.']],
      },
    ],
  }),
  ...T.store('mirror-lake', {
    lines: [
      ['Orbs, salves, charms. Everything kept dry,', 'which is harder than it sounds up here.'],
      ['Frost Orbs are tuned for cold lands. Use them up here.'],
    ],
    folk: [
      {
        speaker: 'Wrapped-up shopper',
        lines: [['Snowdrifts hide the cold Kindrels.', 'Go in with a rested team. It’s a long walk back.']],
      },
    ],
  }),
  T.folk(
    'mirror-lake',
    'mirror-lake-keeper',
    'Lake keeper',
    react(
      {
        lines: [
          ['Lamps lit, ice checked, sky counted. All in order on my side of the lake.'],
          [
            'The fleet camped on the shore one night and left at dawn, heading east.',
            'They never looked at the sky once.',
          ],
        ],
      },
      {
        flag: CREST.mirrorLake,
        lines: [['Ylva’s crest. She only gives it to those who change.', 'The lake saw you do it.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The lake showed two dawns this week.', 'Something old woke and went back to sleep content.'],
        ],
      },
    ),
  ),
  T.folk('mirror-lake', 'lampwright', 'Lampwright', [
    ['A glow lantern burns cold and steady. It sees you through the dark under the ice.'],
    ['I learned the trade from the lake keeper. Everything she knows, I know half of.'],
  ]),
  T.folk(
    'mirror-lake',
    'mirror-lake-ice-fisher',
    'Ice fisher',
    react(
      {
        lines: [
          ['Fish bite slower when the sky is clear. Kindrels bite faster.'],
          ['Elder Ylva Morrow fishes here at dawn.', 'She says the lake shows how you battle.'],
        ],
      },
      {
        flag: CREST.mirrorLake,
        emote: '!',
        lines: [['Ylva came to fish smiling this morning.', 'Was that you? It must have been you.']],
      },
    ),
  ),
  T.folk(
    'mirror-lake',
    'mirror-lake-sky-reader',
    'Sky reader',
    react(
      {
        lines: [
          ['I read the sky over the lake for the Order.', 'The old records say a star fell here once.'],
        ],
      },
      {
        flag: FOSSILS_READ,
        lines: [['The cliffs and the sky say the same thing, I think.', 'Everything here began together.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [
          [
            'The university wants copies of my sky records!',
            'Twenty years of notes, and someone wants to read them.',
          ],
        ],
      },
    ),
  ),
  T.folk('mirror-lake', 'mirror-lake-glacier-scout', 'Glacier scout', [
    ['The Glacier Steps go north from here. The ice moves a hand’s width every year.'],
    ['Take a lantern if you go under the ice. The lampwright won’t let you leave without one.'],
  ]),

  // Reedmouth: the estuary town.
  ...T.mendingHouse('reedmouth', {
    healer: 'Healer Tove',
    greeting: ['Salt in the wounds, they say. Here it’s only salt.', 'Let me rinse them off.'],
    farewell: ['Rested. The tide’s turning, too. A good time to travel.'],
    folk: [
      {
        speaker: 'Soggy visitor',
        lines: [['Elder Oswin Tarrant trains Water.', 'Grass and Electric do well. Fire and Terra sink.']],
      },
      {
        speaker: 'Estuary local',
        lines: [
          ['Rootgather is east, past the big forest’s edge.', 'The root wall there needs a grapple line.'],
        ],
      },
    ],
  }),
  ...T.store('reedmouth', {
    lines: {
      flag: STORY_DONE,
      before: [
        ['Orbs, salves, charms. I won’t sell you a boat.', 'Nobody here can, this week.'],
        ['Shore Orbs suit the reedbeds and the mudflats.'],
      ],
      after: [
        [
          'The fleet stood down and rowed our boats back.',
          'Orbs, salves, charms. Business as usual, with boats.',
        ],
        ['Shore Orbs suit the reedbeds and the mudflats.'],
      ],
    },
    folk: [
      {
        speaker: 'Reedbed shopper',
        lines: [
          ['Wild Kindrels hide in the estuary reedbeds.', 'Walk through the reeds slowly to meet them.'],
        ],
      },
    ],
  }),
  T.folk(
    'reedmouth',
    'reedmouth-beacon-keeper',
    'Beacon keeper Osk',
    react(
      {
        lines: [
          [
            'I light the old beacon every dusk. Have for forty years.',
            'Fleet ships steer by it now. I light it anyway.',
          ],
          ['A light doesn’t choose who it helps. That’s the point of a light.'],
        ],
      },
      {
        flag: 'first-wilds-story-done',
        lines: [['The fleet’s ships are leaving by my light.', 'Same light. Better use.']],
      },
    ),
  ),
  T.folk(
    'reedmouth',
    'reedmouth-keeper',
    'Reedmouth keeper',
    react(
      {
        lines: [
          [
            'Forty boats in the estuary, last month. Today, none.',
            'The coin’s in a chest. It doesn’t float.',
          ],
        ],
      },
      {
        flag: CREST.reedmouth,
        lines: [['Oswin’s crest. He waited forty years for a worthy tide.', 'Well, four. He rounds up.']],
      },
      {
        flag: STORY_DONE,
        lines: [['Thirty-eight boats came back. Two still owed.', 'I wrote it down. Politely.']],
      },
    ),
  ),
  T.folk(
    'reedmouth',
    'reedmouth-mudlark',
    'Mudlark',
    react(
      {
        lines: [
          ['Low tide is the best tide. The mud gives back what the river dropped.'],
          ['I found a shell bigger than my head once. The Order warden made me put it back.'],
        ],
      },
      {
        flag: CREST.reedmouth,
        emote: '!',
        lines: [
          ['You beat Elder Oswin? I found his lost hat once.', 'He gave me a fish for it. A big fish.'],
        ],
      },
    ),
  ),
  T.folk(
    'reedmouth',
    'reedmouth-dock-hand',
    'Dock hand',
    react(
      {
        lines: [
          ['No boats, no work. I’ve mended the same net four times.'],
          ['Elder Oswin Tarrant says patience is a skill. I’m getting very skilled.'],
        ],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [
          [
            'Boats back, nets mended, work again. Patience paid.',
            'Don’t tell the elder he was right. He knows.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'reedmouth',
    'reedmouth-order-warden',
    'Warden Halloran',
    react(
      {
        lines: [
          ['Order warden, Reedmouth post. The estuary is the Wilds’ front door.'],
          ['The fleet came through it and took every boat in town.', 'The Steward has not forgotten.'],
        ],
      },
      {
        flag: CREST.reedmouth,
        lines: [['The Tide Crest. Our elder doesn’t give many.', 'Wear it where the fleet can see it.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The Steward wants the university’s boats welcomed. By me!', 'I’m practising a smile.']],
      },
    ),
  ),

  // Rootgather: the village between the roots.
  ...T.mendingHouse('rootgather', {
    healer: 'Healer Elowen',
    greeting: ['The roots keep the village warm and the Kindrels calm.', 'Sit, let them rest.'],
    farewell: ['Rested and rooted. Go gently under the big trees.'],
    folk: [
      {
        speaker: 'Moss-stained visitor',
        lines: [
          [
            'Elder Maelis Thorne trains Grass. Fire, Ice, Air,',
            'Poison and Bug do well. Water and Terra get tangled.',
          ],
        ],
      },
      {
        speaker: 'Root dweller',
        lines: [
          [
            'This is the last mending house before the great tree',
            'and the World Arena. Rest here before you go on.',
          ],
        ],
      },
    ],
  }),
  ...T.store('rootgather', {
    lines: [
      ['Orbs, salves, charms. The salves are moss-pressed.', 'They smell odd and work well.'],
      ['Canopy Orbs are tuned for forests. Bring some into the ferns.'],
    ],
    folk: [
      {
        speaker: 'Careful shopper',
        lines: [
          ['Whole Tonics cost more, but they heal everything.', 'Worth carrying before the World Arena.'],
        ],
      },
    ],
  }),
  T.folk(
    'rootgather',
    'rootgather-keeper',
    'Rootgather keeper',
    react(
      {
        lines: [
          [
            'The roots still hum. The Order says the great tree is listening.',
            'I trust the Order. They have kept these woods long.',
          ],
        ],
      },
      {
        flag: ROOTSTOCK_FOUND,
        lines: [['Fleet machines at the great tree? The roots shiver.', 'I can feel it through my boots.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          [
            'The humming has gone soft, like breathing.',
            'The woods are shared now. Bring your students. Walk softly.',
          ],
        ],
      },
    ),
  ),
  T.folk('rootgather', 'rootgather-vine-gardener', 'Vine gardener', [
    ['Nothing in Rootgather is planted. We just ask the roots where they’re going.'],
    ['Elder Maelis Thorne says change is earned, never given.', 'My vines agree. They take their time.'],
  ]),
  T.folk(
    'rootgather',
    'rootgather-moss-kid',
    'Moss kid Lark',
    react(
      {
        lines: [
          [
            'Fleet carts rattle past toward the big tree, day and night.',
            'Nobody tells me what they’re for.',
          ],
        ],
      },
      {
        flag: CREST.rootgather,
        emote: '!',
        lines: [
          ['You beat Elder Maelis! She let me hold her crest once.', 'For one second. It was a good second.'],
        ],
      },
      {
        flag: STORY_DONE,
        emote: '!',
        lines: [
          [
            'Something under the big tree woke up! Then it slept again.',
            'Gran says that’s how the old ones say hello.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'rootgather',
    'rootgather-order-warden',
    'Warden Sorrel',
    react(
      {
        lines: [
          ['Order warden. This is the Listening Root. The whole forest talks through it.'],
          ['Lately it talks about iron and strangers. The Steward hears every word.'],
        ],
      },
      {
        flag: CREST.rootgather,
        lines: [
          ['The root says your name now. Five crests’ worth.', 'The World Arena is east of Heartwood.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          [
            'The root has gone quiet and easy. A good sign.',
            'Your university may study it now. Gently, please.',
          ],
        ],
      },
    ),
  ),

  // Hall pointers and extra townsfolk (track ENTRY-first-wilds): every town has six or more.
  T.folk(
    'emberroot',
    'emberroot-hall-watcher',
    'Hall watcher Dag',
    react(
      {
        lines: [
          [
            'The hall is the big building north of the plaza. Elder Imre trains Fire.',
            'Bring Water, Terra or Rock.',
          ],
          ['He wins slowly, with burns. Carry salves and don’t rush.'],
        ],
      },
      {
        flag: CREST.emberroot,
        emote: '!',
        lines: [
          [
            'I watched the whole thing through the window!',
            'Stonecircle next. Past Cinderfall Road and the plain.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'mirror-lake',
    'mirror-lake-hall-watcher',
    'Ice hall watcher',
    react(
      {
        lines: [
          ['The ice hall is on the north-east shore. Elder Ylva Morrow trains Ice.'],
          ['Fire, Fighting, Rock and Metal types break ice.', 'Grass and Air types freeze fast in there.'],
        ],
      },
      {
        flag: CREST.mirrorLake,
        emote: '!',
        lines: [
          ['The Mirror Crest! Reedmouth is next.', 'Back down the pass, then east across the estuary.'],
        ],
      },
    ),
  ),
  T.folk(
    'reedmouth',
    'reedmouth-hall-watcher',
    'Tide hall watcher',
    react(
      {
        lines: [
          ['The hall is on the north side of town. Elder Oswin Tarrant trains Water.'],
          ['Grass and Electric types do well against him.', 'Fire and Terra types sink.'],
        ],
      },
      {
        flag: CREST.reedmouth,
        emote: '!',
        lines: [['The Tide Crest! Rootgather is next, east.', 'Take your grapple line for the root wall.']],
      },
    ),
  ),
  T.folk(
    'rootgather',
    'rootgather-hall-watcher',
    'Grove hall watcher',
    react(
      {
        lines: [
          ['The hall is north of the plaza. Elder Maelis Thorne trains Grass.'],
          ['Fire, Ice, Air, Poison and Bug types do well there.', 'Water and Terra types get tangled.'],
        ],
      },
      {
        flag: CREST.rootgather,
        emote: '!',
        lines: [['Five crests! The World Arena is east of Heartwood.', 'Rest first. Then show them all.']],
      },
    ),
  ),
  T.folk('rootgather', 'rootgather-traveller', 'Traveller Ode', [
    ['Heartwood is east: deep forest, still pools.', 'The great tree is north of it, the World Arena east.'],
    ['Heartwood has a root-cellar stair down to the Glowroot Caverns.', 'The moss glows. Mind your step.'],
  ]),

  // Travellers on the routes (track ENTRY-first-wilds): tips, not battles.
  T.folk(
    'cinderfall-road',
    'cinderfall-hiker',
    'Rope hiker',
    react(
      {
        lines: [
          ['The cairn by the road holds a grapple line. Take it, it’s for travellers.'],
          ['With the line you can climb the rope-holds in the north.', 'They lead up to the First Nest.'],
        ],
      },
      {
        flag: CREST.emberroot,
        lines: [
          [
            'A crest from Imre? Then the plain is ready for you.',
            'Keep east. Stonecircle is where the roads meet.',
          ],
        ],
      },
    ),
  ),
  T.folk('cinderfall-road', 'cinderfall-ash-picker', 'Ash picker', [
    ['Wild Kindrels hide in the dark ash scrub. Walk through it slowly.'],
    ['Emberroot is just west. Its mending house has the red roof.'],
  ]),
  T.folk('dawnstep-plain', 'dawnstep-traveller', 'Plains traveller', [
    ['Tall grass and flower meadows: the plain is full of wild Kindrels.'],
    ['Stonecircle is east. Its hall trains Terra.', 'Water, Grass and Ice types do well there.'],
  ]),
  T.folk('rimewind-pass', 'rimewind-climber', 'Climber', [
    ['The cliff ahead has rope-holds. A grapple line gets you up.', 'Mirror Lake is at the top.'],
    ['Snowdrifts hide cold Kindrels. Wrap up warm.'],
  ]),
  T.folk('redrock-mesa', 'redrock-prospector', 'Prospector', [
    ['Deep sand slows you down. Dune treads from Stonecircle help.'],
    ['The Fossil Cliffs are up the south cliff. You’ll need a grapple line.'],
  ]),
  T.folk('brackwater-estuary', 'brackwater-wader', 'Wader', [
    ['Nobody wades the channel. Get a reed skiff from the ferrywright in Stonecircle.'],
    ['Reedmouth is on the far bank. Look for its red roof to rest.'],
  ]),
  T.folk('greatroot-fringe', 'greatroot-hiker', 'Fern hiker', [
    ['That wall of roots needs a grapple line. Rootgather is past it.'],
    ['Wild Kindrels hide in the ferns. The big trees keep it shady.'],
  ]),
  T.folk('heartwood', 'heartwood-traveller', 'Forest traveller', [
    ['North of here is the Origin Tree. East is the World Arena.'],
    [
      'The root-cellar stair goes down to the Glowroot Caverns.',
      'The moss down there glows. Mind your step.',
    ],
  ]),
  T.folk('glacier-steps', 'glacier-steps-walker', 'Ice walker', [
    ['The Steps go nowhere, but the Kindrels up here are strong.', 'Good place to train.'],
    ['Mirror Lake is back down the path, south.', 'Rest at the red roof on the east side of town.'],
  ]),
];

// NPC-REGION: living NPCs (track NPC-REGION). Gifts, the storage keeper and the side quest.
// Changed folk above are edited in place; new people are here so merges stay small.
export const FIRST_WILDS_NPC_LIFE: readonly TownTrigger[] = [
  // Wayhearth, the first town: two welcome gifts, one for the first crest, and storage.
  T.gift('wayhearth', 'wayhearth-quartermaster', 'Quartermaster Fenna', {
    before: [['New to the Wilds? Everyone through the gate', 'gets a pouch of Summit Orbs from me.']],
    item: 'summit-orb',
    qty: 5,
    after: [['Summit Orbs catch the strong wild ones out here.', 'Wear a Kindrel down first, then throw.']],
  }),
  T.gift('wayhearth', 'wayhearth-herbalist', 'Herbalist Ama', {
    before: [
      ['Off to Emberroot Hall? Elder Imre burns everyone.', 'Take these. They heal and clear a burn.'],
    ],
    item: 'remedy-tonic',
    qty: 3,
    after: [['A Remedy Tonic heals half and clears any burn.', 'Use one early. Burns add up.']],
  }),
  T.gift('wayhearth', 'wayhearth-gran', 'Gran Hesper', {
    before: react(
      {
        lines: [
          ['Pip says you mean to take on Imre’s hall.', 'Come back with his crest. I’ll have something.'],
        ],
      },
      {
        flag: CREST.emberroot,
        emote: '!',
        lines: [['There it is, Imre’s crest!', 'I knew Pip was right about you.']],
      },
    ),
    item: 'whole-tonic',
    qty: 2,
    after: [['Whole Tonics heal everything. Save them for a hall.', 'And come tell Pip a story sometime.']],
    when: CREST.emberroot,
  }),
  T.folk('wayhearth', 'wayhearth-storage-keeper', 'Keeper Tamsin', [
    ['I’m Tamsin. I look after travellers’ Kindrels.', 'Want to change who walks with you? It’s easy.'],
    ['Open your team and pick a Kindrel.', 'Choose “To storage”, and it rests with me.'],
    ['To bring one back, open Storage from your team.', 'Pick a Kindrel and choose “Add to team”.'],
    ['Halls here only take Kindrels caught in the Wilds.', 'Catch a few, then swap them in.'],
  ]),

  // One gift in every other town, fit for the Wilds' level band.
  T.gift('emberroot-forge', 'emberroot-kiln-smith', 'Kiln-smith Doro', {
    before: [['Ember Orbs from my own kiln. Tuned for hot lands.', 'Take a few for Cinderfall Road.']],
    item: 'ember-orb',
    qty: 4,
    after: [['Ember Orbs catch best in the badlands.', 'Out of the heat, a Summit Orb is better.']],
  }),
  T.gift('stonecircle', 'stonecircle-camp-cook', 'Camp cook Berit', {
    before: [['You look worn thin. Soup? No?', 'Then take salves. Nobody leaves my fire empty-handed.']],
    item: 'deep-salve',
    qty: 4,
    after: [['Deep Salves heal half. Better than my soup.', 'Don’t tell the forager I said that.']],
  }),
  T.gift('mirror-lake', 'mirror-lake-knitter', 'Knitter Signe', {
    before: [['Off to the ice hall? Ylva’s Kindrels bite with frost.', 'Here. I knit this one tight.']],
    item: 'wool-scarf',
    after: [['A Kindrel holding the scarf can’t get frostbite.', 'Give it to whoever faces Ylva first.']],
  }),
  T.gift('reedmouth', 'reedmouth-fish-smoker', 'Fish smoker Ida', {
    before: [['The fleet took our boats, not our manners.', 'Every guest gets something. Today, orbs.']],
    item: 'summit-orb',
    qty: 3,
    after: [['The reedbeds hide strong Kindrels.', 'A Summit Orb holds them better than a net.']],
  }),
  T.gift('rootgather', 'rootgather-moss-presser', 'Moss presser Wilf', {
    before: [
      ['Heading for the great tree, or the arena?', 'Either way, take sparks. Kindrels fall out there.'],
    ],
    item: 'rekindle-spark',
    qty: 3,
    after: [['A Rekindle Spark wakes a fainted Kindrel.', 'Keep one ready in every big battle.']],
  }),
];

/** The side quest (track NPC-REGION): the Stonecircle tale-keeper's silent apprentice. */
export const APPRENTICE_QUEST = sideQuest('first-wilds', {
  id: 'quiet-apprentice',
  title: 'The quiet apprentice',
  giver: { area: 'stonecircle-lore-house', npc: 'stonecircle-tale-keeper', speaker: 'Tale-keeper Orsolya' },
  ask: [
    ['My apprentice went to copy the old bones', 'at the Fossil Cliffs. He promised a letter.'],
    ['Nothing for weeks. Could you see that he’s well?', 'The cliffs are south, past Redrock Mesa.'],
  ],
  reminder: [['Any word from Joachim?', 'He’s at the Fossil Cliffs, south past Redrock Mesa.']],
  find: {
    kind: 'talk',
    area: 'fossil-cliffs',
    npc: 'fossil-apprentice',
    speaker: 'Apprentice Joachim',
    lines: [
      ['Orsolya sent you? The letter! I forgot.', 'I copied bones all day and forgot to eat, too.'],
      ['Tell her the copies are done, and I’m well.', 'And that the bones are older than her stories.'],
    ],
    otherwise: [
      ['Every mark in this rock was a Kindrel once.', 'I copy them before the wind wears them away.'],
    ],
    label: 'Find Orsolya’s apprentice at the Fossil Cliffs.',
  },
  returnLabel: 'Tell Orsolya in Stonecircle that her apprentice is well.',
  thanks: [['He forgot to eat? Of course he did.', 'Thank you. Take these for the road.']],
  reward: { item: 'bright-rekindle', qty: 2 },
  after: [['Older than my stories, he says. Cheeky boy.', 'I’ll have to write new ones.']],
});
export const FIRST_WILDS_QUESTS = [APPRENTICE_QUEST.quest, ...TOWNLIFE_QUESTS];
export const FIRST_WILDS_QUEST_FOLK: readonly TownTrigger[] = [
  ...APPRENTICE_QUEST.triggers,
  ...TOWNLIFE_QUEST_FOLK,
];

// TOWNLIFE-first-wilds: the people of the new rooms and the route events. Quest givers and the
// people of a quest's middle step get their scripts from `./quests` (`TOWNLIFE_QUEST_FOLK`).
const FW_ARRIVED = 'first-wilds-arrived';
export const FIRST_WILDS_TOWNLIFE_FOLK: readonly TownTrigger[] = [
  // Wayhearth: the bathhouse and the store's porter.
  T.folk('wayhearth-bathhouse', 'wayhearth-bath-attendant', 'Bath attendant Rui', [
    [
      'The spring feeds this pool before it reaches the village.',
      'Kindrels first, then people. Spring rule.',
    ],
    ['If the water’s cool today, blame the fleet’s ash.', 'Ottilie by the spring is trying to fix it.'],
  ]),
  T.folk(
    'wayhearth-bathhouse',
    'wayhearth-soaker',
    'Soaking hiker',
    react(
      { lines: [['Two weeks on the fleet’s ship, then this.', 'I may never leave the water again.']] },
      {
        flag: 'first-wilds-quest-spring-brother-done',
        lines: [['Warm again! Whoever fixed the channel,', 'I owe them a very long, very wet hug.']],
      },
    ),
  ),
  T.folk('wayhearth-store', 'wayhearth-store-porter', 'Porter’s boy', [
    [
      'Those crates are the quartermaster’s spare orbs.',
      'She says every traveller gets a pouch. Ask her outside.',
    ],
  ]),

  // Emberroot: the forge and the store.
  T.folk(
    'emberroot-forge',
    'emberroot-forge-apprentice',
    'Forge apprentice',
    react(
      {
        lines: [
          ['Master Doro fires orbs in the north kiln.', 'The south one’s for tools. Never mix them up.'],
          ['Since the fleet capped the east vent, both kilns run cold.', 'Bettina outside is furious.'],
        ],
      },
      {
        flag: 'first-wilds-quest-capped-vent-found',
        emote: '♪',
        lines: [['The kilns are roaring again! Feel that heat!', 'Bettina says you beat the surveyor flat.']],
      },
    ),
  ),
  T.folk('emberroot-store', 'emberroot-orb-tester', 'Orb tester', [
    ['I test every orb from Doro’s kiln by hand.', 'This one’s fine. So is this one. And this one.'],
    ['Ember Orbs work best in hot country.', 'Out on the plain, buy Summit Orbs instead.'],
  ]),

  // Stonecircle: the lore house and the store.
  T.folk(
    'stonecircle-lore-house',
    'stonecircle-lore-listener',
    'Lore listener',
    react(
      {
        lines: [
          [
            'Orsolya says the circle was raised round the Speaking Stone',
            'by people who knew the Kindrels first.',
          ],
        ],
      },
      {
        flag: 'first-wilds-alliance',
        lines: [
          [
            'A whole camp round the Speaking Stone again!',
            'Orsolya says this is a story she’ll tell for years.',
          ],
        ],
      },
    ),
  ),
  T.folk('stonecircle-store', 'stonecircle-supply-runner', 'Supply runner', [
    ['I carry salves out to the camp by the stone.', 'Rafe hands them out faster than I can run.'],
  ]),

  // Mirror Lake: the store.
  T.folk(
    'mirror-lake-store',
    'mirror-lake-lamp-buyer',
    'Lamp buyer',
    react(
      {
        lines: [
          [
            'The Star Watch lamp went out. Nobody sells Glow Amber.',
            'Hedda’s asking travellers to look by the tarn.',
          ],
        ],
      },
      {
        flag: 'first-wilds-quest-star-amber-done',
        lines: [
          ['The Watch is lit again. I saw it from the ice last night.', 'Like a second moon on the lake.'],
        ],
      },
    ),
  ),

  // Reedmouth: the boat shed and the store.
  T.folk(
    'reedmouth-boat-shed',
    'reedmouth-boat-builder',
    'Boat-builder Sten',
    react(
      {
        lines: [
          [
            'The fleet took every boat in Reedmouth. Every one.',
            'So I build a new one. One plank at a time.',
          ],
          [
            'When she floats, she’s for the whole town.',
            'Nobody requisitions a boat that belongs to everyone.',
          ],
        ],
      },
      {
        flag: 'first-wilds-story-done',
        emote: '♪',
        lines: [
          [
            'The fleet is sending our boats back! All of them!',
            'I’m finishing this one anyway. She deserves the water.',
          ],
        ],
      },
    ),
  ),
  T.folk('reedmouth-boat-shed', 'reedmouth-builder-kid', 'Builder’s kid', [
    ['I hold the nails. That’s my job. It’s an important job.'],
  ]),
  T.folk('reedmouth-store', 'reedmouth-rope-seller', 'Rope seller', [
    ['Rope sells well since the fleet came. Everyone’s tying things down.'],
    ['Shore Orbs catch best by the water. The reeds hide the strong ones.'],
  ]),

  // Rootgather: the root-singer's house and the store.
  T.folk('rootgather-root-house', 'rootgather-singer-grandson', 'Wenna’s grandson', [
    ['Gran hears the roots. I hear Gran. That’s how it works.'],
    ['She hasn’t sung since the fleet went to the great tree.', 'The house is too quiet.'],
  ]),
  T.folk('rootgather-store', 'rootgather-seed-sorter', 'Seed sorter', [
    ['Moss seed, fern seed, and seed nobody can name.', 'The last kind grows the best.'],
    ['Canopy Orbs catch best under the big trees.'],
  ]),

  // Roadside healers (owner decision v0.73): `T.healFolk` heals but never sets the wake-up
  // point. One per long stretch: the cairn covers Cinderfall Road, the First Nest and the west
  // of Dawnstep Plain; the root warden covers Heartwood and the Origin Tree.
  T.healFolk(
    'cinderfall-road',
    'cinderfall-cairn-medic',
    'Cairn medic Esme',
    ['The Order keeps a kettle by the cairn for climbers.', 'Sit. Your Kindrels first, then you.'],
    ['Rested. The nest is up the rope-holds, north.', 'Emberroot’s mending house is back west.'],
  ),
  T.healFolk(
    'glacier-steps',
    'glacier-steps-hut-nurse',
    'Ice-hut nurse Liv',
    ['Cold gets into a Kindrel faster than you’d think.', 'Come by the stove a moment.'],
    ['Warm again. Mirror Lake’s mending house is down the path, south.'],
  ),
  T.healFolk(
    'fossil-cliffs',
    'fossil-cliffs-camp-medic',
    'Dig-camp medic Tomas',
    ['The warden’s dig camp patches up anyone who climbs this far.', 'Hold still.'],
    ['Done. Stonecircle is the nearest mending house, back north.'],
  ),
  T.healFolk(
    'heartwood',
    'heartwood-root-warden',
    'Root warden Orrin',
    ['The Order keeps a rest under these roots for travellers.', 'Let me see your team.'],
    ['All mended. The Origin Tree is north; Rootgather rests you too.'],
  ),

  // Route events: people the region's trouble has put on the road.
  T.folk(
    'dawnstep-plain',
    'dawnstep-runaway',
    'Runaway conscript',
    react(
      {
        lines: [
          [
            'Don’t tell the fleet you saw me. Please.',
            'They drafted my Kindrel and me together. I walked away.',
          ],
          ['The Order camp is at Stonecircle, east. I’m afraid to go.', 'What if they send me back?'],
        ],
      },
      {
        flag: FW_ARRIVED,
        lines: [
          [
            'You met the Steward? Is she as hard as they say?',
            'Maybe I’ll go to Stonecircle. Maybe tomorrow.',
          ],
        ],
      },
      {
        flag: 'first-wilds-alliance',
        emote: '!',
        lines: [
          [
            'Rafe at the camp said I could stay. Just like that.',
            'I’m going. My Kindrel is already halfway there.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'rimewind-pass',
    'rimewind-rope-warden',
    'Order rope warden',
    react(
      {
        lines: [
          [
            'The fleet cut the old ropes on this cliff to slow us down.',
            'Only a grapple line gets you up now.',
          ],
          ['There’s one in the cairn on Cinderfall Road.', 'The Order leaves it there for travellers.'],
        ],
      },
      {
        flag: 'first-wilds-alliance',
        lines: [
          ['The alliance sent rope. I’ll have new holds up by spring.', 'Until then, the grapple line.'],
        ],
      },
    ),
  ),
  T.folk(
    'redrock-mesa',
    'redrock-drover',
    'Survey drover',
    react(
      {
        lines: [
          [
            'My cart’s axle-deep in the dunes. Fleet survey cart.',
            'Full of stakes for the Fossil Cliffs dig.',
          ],
          ['Dune treads would have saved me. Stonecircle’s trader has them.'],
        ],
      },
      {
        flag: 'first-wilds-fossils-read',
        lines: [
          [
            'The dig’s called off. My cart can stay in the sand.',
            'I’m a drover, not a soldier. I’m going home.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'brackwater-estuary',
    'brackwater-ferry-keeper',
    'Ferry keeper Annick',
    react(
      {
        lines: [
          ['This was the Reedmouth ferry landing. The fleet took the ferry.', 'Cut the rope clean through.'],
          [
            'You want across? A reed skiff from Stonecircle’s ferrywright',
            'will carry you. That’s all that crosses now.',
          ],
        ],
      },
      {
        flag: 'first-wilds-story-done',
        emote: '♪',
        lines: [
          [
            'The ferry’s coming back! The fleet’s returning the boats.',
            'I’ve kept the rope waiting for her.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'greatroot-fringe',
    'greatroot-order-scout',
    'Order scout',
    react(
      {
        lines: [
          [
            'Keep your voice down. A fleet picket holds the far path.',
            'Past the root wall, by the forest road east.',
          ],
          ['They let no one through to Rootgather without a fight.', 'I’m counting how many there are.'],
        ],
      },
      {
        flag: 'first-wilds-story-done',
        lines: [
          ['The picket packed up this morning. Not a word.', 'I counted them out. Same number as came in.'],
        ],
      },
    ),
  ),
  T.folk(
    'heartwood',
    'heartwood-straggler',
    'Fleet straggler',
    react(
      {
        lines: [
          [
            'I fell out of the drill column. My Kindrel wouldn’t march.',
            'It sat down by these pools and wouldn’t move.',
          ],
          ['I’ve sat down with it. I don’t think I’m going back.'],
        ],
      },
      {
        flag: 'first-wilds-story-done',
        lines: [
          [
            'The Marshal surrendered, they say. I didn’t see it.',
            'I was here, by the pools, where my Kindrel wanted to be.',
          ],
        ],
      },
    ),
  ),
];

/**
 * The route beats (track TOWNLIFE-first-wilds, `./beats`): the region loader reads `enterArea`
 * triggers from arrays named `*_BEATS` (track TOWNLIFE-CORE).
 */
export const FIRST_WILDS_BEATS = [...FIRST_WILDS_ROUTE_BEATS];
