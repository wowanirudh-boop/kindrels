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
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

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

export const FIRST_WILDS_TOWNSFOLK: readonly TownTrigger[] = [
  // Wayhearth: the gate village (track ENTRY-first-wilds). No hall; every line points somewhere.
  ...T.mendingHouse('wayhearth', {
    greeting: ['Welcome in! Long trip from the gate?', 'Let me see your Kindrels.'],
    farewell: ['All rested. Come back whenever they’re tired. It’s free.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          [
            'Emberroot Hall trains Fire, and its team burns you slowly.',
            'A Remedy Tonic heals and clears a burn.',
          ],
        ],
      },
      {
        speaker: 'Resident',
        lines: [
          ['Every town in the Wilds has a red roof like this one.', 'The blue roof is always the store.'],
        ],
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
        speaker: 'Shopper',
        lines: [
          ['Wear a wild Kindrel down before you throw.', 'A Lull Orb works best once it’s asleep or burned.'],
        ],
      },
    ],
  }),
  T.folk('wayhearth', FIRST_WILDS_GREETER, GREETER_NAME, {
    flag: NEST_HELD,
    before: [
      [
        'The red roof right by the gate is the mending house.',
        'The blue roof north-east of the plaza is the store.',
      ],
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
  T.folk('wayhearth', 'wayhearth-porter', 'Porter', [
    ['See the red roof just up from the road? The mending house.', 'Rest there free, as often as you like.'],
    ['If your team falls in battle, you wake up', 'in the last mending house you visited.'],
  ]),
  T.folk('wayhearth', 'wayhearth-order-runner', 'Order runner', {
    flag: STORY_DONE,
    before: [
      [
        'I run messages for the Order. We keep the Wilds safe.',
        'Our Steward is in Emberroot. She meets every visitor.',
      ],
      ['Be polite to her. She has had a hard week with the fleet.'],
    ],
    after: [
      [
        'The Steward says the Wilds are shared with your university now.',
        'I run twice as many messages. Worth it.',
      ],
    ],
  }),
  T.folk('wayhearth', 'wayhearth-kid', 'Kid', [
    ['Gran says Kindrels lived in the Wilds before people had names.', 'She says it like she remembers.'],
    ['The vent in the plaza is the village hearth. It never goes out.', 'That’s why we’re called Wayhearth!'],
  ]),
  T.folk('wayhearth', 'wayhearth-hall-fan', 'Hall fan', [
    [
      'Emberroot Hall is the first hall. Elder Imre Vaskel trains Fire.',
      'His team burns you slowly. Bring salves.',
    ],
    ['Water, Terra and Rock types hit Fire hard.', 'Grass, Ice, Bug and Metal types will struggle.'],
  ]),
  T.folk('wayhearth', 'wayhearth-lookout', 'Lookout', {
    flag: NEST_HELD,
    before: [
      [
        'Grey ships came round the cape four days ago. The Iron Fleet.',
        'Their crews marched past us without a word.',
      ],
      [
        'They took the cliff road to the First Nest, where young Kindrels hatch.',
        'The Order is worried sick.',
      ],
    ],
    after: [
      ['The fleet’s crews left the nest. The hatchlings are safe.', 'I still watch the road. Old habit.'],
    ],
  }),
  T.folk('wayhearth', 'wayhearth-catcher', 'Catcher', [
    ['No wild Kindrels in the village. Too much foot traffic.', 'Try Cinderfall Road, east of Emberroot.'],
    ['Walk through the dark ash scrub and they’ll find you.', 'Bring orbs. The shop here has plenty.'],
  ]),
  T.folk('wayhearth', 'wayhearth-spring-keeper', 'Spring keeper', [
    ['The spring is warm all year. Badland Kindrels come to soak at dusk.'],
    ['Look, but don’t swim. It’s their bath, not ours.'],
  ]),
  T.folk('wayhearth', 'wayhearth-traveller', 'Traveller', [
    [
      'On Cinderfall Road there’s a cairn with a rope line in it. Take it.',
      'It lets you climb the old rope-holds.',
    ],
    [
      'The road east goes Emberroot, Cinderfall Road, then the plains.',
      'Stonecircle sits where every road meets.',
    ],
  ]),

  // Emberroot: the gate town on the badlands.
  ...T.mendingHouse('emberroot', {
    greeting: ['Ash in the lungs, ash in the fur.', 'Let me see your Kindrels.'],
    farewell: ['There. Warm through, like a stone left by the vent.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          [
            'I lost to Elder Imre twice. Burns, every time.',
            'Next time: Water, Terra or Rock, and Remedy Tonics.',
          ],
        ],
      },
      {
        speaker: 'Resident',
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
        speaker: 'Shopper',
        lines: [['Ember Orbs are tuned for hot lands.', 'Out on the ash road they beat a plain orb.']],
      },
    ],
  }),
  T.folk('emberroot', 'emberroot-keeper', 'Emberroot keeper', {
    flag: NEST_HELD,
    before: [
      [
        'You came in on the fleet’s charts. So did the fleet, four days ago.',
        'Their crews marched up the cliff road and never looked back at the town.',
      ],
      ['The Steward met you at the gate, I hear. She meets everyone at the gate.'],
    ],
    after: [
      [
        'Word came down the cliff road: the nest holds, and the shells are back in the ring.',
        'The Order won’t say thank you. I will. Thank you.',
      ],
    ],
  }),
  T.folk('emberroot', 'ember-wayfarer', 'Wayfarer', [
    [
      'Cinderfall Road runs east from here, all ash and old fire.',
      'Walk it at a steady pace. The vents breathe on their own clock.',
    ],
    [
      'I mark the trail for whoever comes after. Lately that’s been fleet crews.',
      'They walk too fast and step on every vent.',
    ],
  ]),
  T.folk('emberroot', 'emberroot-order-warden', 'Order warden', {
    flag: STORY_DONE,
    before: [
      [
        'Order warden, Emberroot post. The hall is open to challengers.',
        'Elder Imre Vaskel has kept its fire lit for sixty years.',
      ],
      ['The Steward’s orders are short: watch the visitors, and watch the fleet closer.'],
    ],
    after: [
      [
        'The Steward says the Wilds are a shared reserve now.',
        'So I’m to help visitors, not watch them. I’m learning.',
      ],
    ],
  }),
  T.folk('emberroot', 'emberroot-ash-kid', 'Kid', {
    flag: NEST_HELD,
    before: [
      ['The vents hum when a Kindrel hatches up at the nest. Gran says so.', 'I listen every night.'],
      ['Fleet folk asked me the way to the cliff road. I pointed. Was that wrong?'],
    ],
    after: [
      [
        'The vents hummed all night! Gran says a whole clutch hatched up at the nest.',
        'I told you I listen.',
      ],
    ],
  }),
  T.folk('emberroot', 'emberroot-vent-forager', 'Forager', [
    ['Ash scrub grows back greener after every eruption. Fire feeds the roots here.'],
    [
      'That’s the town’s name, you know. The old fire under, the roots on top.',
      'Mind the lava lookout. Admire it, don’t touch it.',
    ],
  ]),

  // Stonecircle: the crossroads of the plains, and the alliance's camp.
  ...T.mendingHouse('stonecircle', {
    greeting: [
      'Every road in the Wilds crosses here,',
      'and every traveller limps in tired. Let me see them.',
    ],
    farewell: ['Rested and ready. The stones will wait for you.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          ['Elder Halma Grist trains Terra in the circle hall.', 'Water, Grass and Ice types do well there.'],
        ],
      },
      {
        speaker: 'Resident',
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
        speaker: 'Shopper',
        lines: [
          ['Going south to the red desert? Dune Orbs catch best', 'in dry country. I always carry a few.'],
        ],
      },
    ],
  }),
  T.folk('stonecircle', 'stonecircle-keeper', 'Stonecircle keeper', {
    flag: ALLIANCE,
    before: [
      [
        'Stonecircle has always been where roads meet. Even before there were roads.',
        'The fleet’s charts mark our camp ground. Nobody asked us.',
      ],
    ],
    after: [
      [
        'Every faction round one fire, in my circle. The stones have seen stranger.',
        'Not much stranger, mind.',
      ],
    ],
  }),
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
  T.folk('stonecircle', 'stonecircle-camp-forager', 'Forager', {
    flag: ALLIANCE,
    before: [
      ['The old camp ground sits empty most years. Fires in the ring only, the Steward says.'],
      ['I gather wild leeks out here. Somebody always turns up hungry.'],
    ],
    after: [
      [
        'I bring leeks for the camp soup. The cook thanks me and ruins them anyway.',
        'Nicest person in the camp, mind.',
      ],
    ],
  }),
  T.folk('stonecircle', 'stonecircle-stone-warden', 'Stone warden', {
    flag: STORY_DONE,
    before: [
      ['Order warden. I keep the circle’s stones upright and its story straight.'],
      ['Elder Halma Grist says every battle among the stones is remembered.', 'So make yours a good one.'],
    ],
    after: [
      [
        'The Steward has opened the Wilds to your university. Walk softly in the circle.',
        'The stones are listening. They always were.',
      ],
    ],
  }),
  T.folk('stonecircle', 'stonecircle-plains-herder', 'Herder', [
    ['The grass out here is older than any town. The Kindrels graze it short and move on.'],
    [
      'The fleet’s carts cut ruts across the old grazing. The grass will forgive them.',
      'It takes a few seasons, that’s all.',
    ],
  ]),

  // Mirror Lake: the glacier-lake town.
  ...T.mendingHouse('mirror-lake', {
    greeting: ['Cold hands, warm Kindrels. That’s the rule by the lake.', 'Let me see to them.'],
    farewell: ['All well. The lake will show you looking better already.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          [
            'Elder Ylva Morrow trains Ice. Bring Fire, Fighting,',
            'Rock or Metal. Grass and Air types freeze fast.',
          ],
        ],
      },
      {
        speaker: 'Resident',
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
        speaker: 'Shopper',
        lines: [['Snowdrifts hide the cold Kindrels.', 'Go in with a rested team. It’s a long walk back.']],
      },
    ],
  }),
  T.folk('mirror-lake', 'mirror-lake-keeper', 'Lake keeper', {
    flag: STORY_DONE,
    before: [
      ['Lamps lit, ice checked, sky counted. All in order on my side of the lake.'],
      [
        'The fleet camped on the shore one night and left at dawn, heading east.',
        'They never looked at the sky once. Unlucky, that.',
      ],
    ],
    after: [
      [
        'The lake showed two dawns this week. One in the sky, one in the water.',
        'Something old woke and went back to sleep content. I can feel it.',
      ],
    ],
  }),
  T.folk('mirror-lake', 'lampwright', 'Lampwright', [
    ['A glow lantern burns cold and steady. It sees you through the dark under the ice.'],
    ['I learned the trade from the lake keeper. Everything she knows, I know half of.'],
  ]),
  T.folk('mirror-lake', 'mirror-lake-ice-fisher', 'Ice fisher', [
    ['Fish bite slower when the sky is clear. Kindrels bite faster. Watch your line.'],
    [
      'Elder Ylva Morrow fishes here at dawn. She says the lake shows how you battle.',
      'Hope it shows her something nice.',
    ],
  ]),
  T.folk('mirror-lake', 'mirror-lake-sky-reader', 'Sky reader', {
    flag: STORY_DONE,
    before: [
      [
        'I read the sky over the lake for the Order.',
        'The old records say a star fell here once. The lake still keeps the glint.',
      ],
    ],
    after: [
      [
        'The university wants copies of my sky records, and the Steward said yes!',
        'Twenty years of notes, and someone finally wants to read them.',
      ],
    ],
  }),
  T.folk('mirror-lake', 'mirror-lake-glacier-scout', 'Glacier scout', [
    ['The Glacier Steps go north from here. The ice moves a hand’s width every year.'],
    ['Take a lantern if you go under the ice. The lampwright won’t let you leave without one.'],
  ]),

  // Reedmouth: the estuary town.
  ...T.mendingHouse('reedmouth', {
    greeting: ['Salt in the wounds, they say. Here it’s only salt.', 'Let me rinse them off.'],
    farewell: ['Rested. The tide’s turning, too. A good time to travel.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [['Elder Oswin Tarrant trains Water.', 'Grass and Electric do well. Fire and Terra sink.']],
      },
      {
        speaker: 'Resident',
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
        speaker: 'Shopper',
        lines: [
          ['Wild Kindrels hide in the estuary reedbeds.', 'Walk through the reeds slowly to meet them.'],
        ],
      },
    ],
  }),
  T.folk('reedmouth', 'reedmouth-keeper', 'Reedmouth keeper', {
    flag: STORY_DONE,
    before: [
      ['Forty boats in the estuary, last month. Today, none.', 'The coin’s in a chest. It doesn’t float.'],
    ],
    after: [['Thirty-eight boats came back. Two still owed.', 'I wrote it down. Politely.']],
  }),
  T.folk('reedmouth', 'reedmouth-mudlark', 'Mudlark', [
    ['Low tide is the best tide. The mud gives back what the river dropped.'],
    ['I found a shell bigger than my head once. The Order warden made me put it back.'],
  ]),
  T.folk('reedmouth', 'reedmouth-dock-hand', 'Dock hand', {
    flag: STORY_DONE,
    before: [
      ['No boats, no work. I’ve mended the same net four times.'],
      ['Elder Oswin Tarrant says patience is a skill. I’m getting very skilled.'],
    ],
    after: [
      ['Boats back, nets mended, work again. Patience paid.', 'Don’t tell the elder he was right. He knows.'],
    ],
  }),
  T.folk('reedmouth', 'reedmouth-order-warden', 'Order warden', {
    flag: STORY_DONE,
    before: [
      ['Order warden, Reedmouth post. The estuary is the Wilds’ front door from the sea.'],
      ['The fleet came through it and took every boat in town. The Steward has not forgotten.'],
    ],
    after: [
      [
        'The Steward wants the university’s boats logged and welcomed. Welcomed! By me!',
        'I’m practising a smile.',
      ],
    ],
  }),

  // Rootgather: the village between the roots.
  ...T.mendingHouse('rootgather', {
    greeting: ['The roots keep the village warm and the Kindrels calm.', 'Sit, let them rest.'],
    farewell: ['Rested and rooted. Go gently under the big trees.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          [
            'Elder Maelis Thorne trains Grass. Fire, Ice, Air,',
            'Poison and Bug do well. Water and Terra get tangled.',
          ],
        ],
      },
      {
        speaker: 'Resident',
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
        speaker: 'Shopper',
        lines: [
          ['Whole Tonics cost more, but they heal everything.', 'Worth carrying before the World Arena.'],
        ],
      },
    ],
  }),
  T.folk('rootgather', 'rootgather-keeper', 'Rootgather keeper', {
    flag: STORY_DONE,
    before: [
      [
        'The roots still hum. The Order says the great tree is listening.',
        'I trust the Order. They have kept these woods longer than anyone.',
      ],
    ],
    after: [
      [
        'The humming has gone soft, like breathing. What slept under the tree is content.',
        'The Order says the woods are shared now. Bring your students. Walk softly.',
      ],
    ],
  }),
  T.folk('rootgather', 'rootgather-vine-gardener', 'Gardener', [
    ['Nothing in Rootgather is planted. We just ask the roots where they’re going.'],
    ['Elder Maelis Thorne says change is earned, never given.', 'My vines agree. They take their time.'],
  ]),
  T.folk('rootgather', 'rootgather-moss-kid', 'Kid', {
    flag: STORY_DONE,
    before: [
      ['Fleet carts rattle past toward the big tree, day and night.', 'Nobody tells me what they’re for.'],
    ],
    after: [
      [
        'Something under the big tree woke up! Then it went back to sleep.',
        'Gran says that’s how the old ones say hello.',
      ],
    ],
  }),
  T.folk('rootgather', 'rootgather-order-warden', 'Order warden', {
    flag: STORY_DONE,
    before: [
      ['Order warden. This is the Listening Root. The whole forest talks through it.'],
      ['Lately it talks about iron and strangers. The Steward hears every word.'],
    ],
    after: [
      [
        'The root has gone quiet and easy. The Steward calls it a good sign.',
        'Your university may study it now. Gently, please. It’s very old.',
      ],
    ],
  }),

  // Hall pointers and extra townsfolk (track ENTRY-first-wilds): every town has six or more.
  T.folk('emberroot', 'emberroot-hall-watcher', 'Hall watcher', [
    [
      'The hall is the big building north of the plaza. Elder Imre trains Fire.',
      'Bring Water, Terra or Rock.',
    ],
    ['He wins slowly, with burns. Carry salves and don’t rush.'],
  ]),
  T.folk('mirror-lake', 'mirror-lake-hall-watcher', 'Hall watcher', [
    ['The ice hall is on the north-east shore. Elder Ylva Morrow trains Ice.'],
    ['Fire, Fighting, Rock and Metal types break ice.', 'Grass and Air types freeze fast in there.'],
  ]),
  T.folk('reedmouth', 'reedmouth-hall-watcher', 'Hall watcher', [
    ['The hall is on the north side of town. Elder Oswin Tarrant trains Water.'],
    ['Grass and Electric types do well against him.', 'Fire and Terra types sink.'],
  ]),
  T.folk('reedmouth', 'reedmouth-net-mender', 'Net mender', [
    ['Reedmouth eats fish, sells fish and talks about fish.', 'We’re very proud of the fish.'],
    [
      'Rootgather is east, past the edge of the big forest.',
      'Bring the grapple line. The roots there are tall.',
    ],
  ]),
  T.folk('rootgather', 'rootgather-hall-watcher', 'Hall watcher', [
    ['The hall is north of the plaza. Elder Maelis Thorne trains Grass.'],
    ['Fire, Ice, Air, Poison and Bug types do well there.', 'Water and Terra types get tangled.'],
  ]),
  T.folk('rootgather', 'rootgather-traveller', 'Traveller', [
    ['Heartwood is east: deep forest, still pools.', 'The great tree is north of it, the World Arena east.'],
    ['Heartwood has a root-cellar stair down to the Glowroot Caverns.', 'The moss glows. Mind your step.'],
  ]),

  // Travellers on the routes (track ENTRY-first-wilds): tips, not battles.
  T.folk('cinderfall-road', 'cinderfall-hiker', 'Hiker', [
    ['The cairn by the road holds a grapple line. Take it, it’s for travellers.'],
    ['With the line you can climb the rope-holds in the north.', 'They lead up to the First Nest.'],
  ]),
  T.folk('cinderfall-road', 'cinderfall-ash-picker', 'Ash picker', [
    ['Wild Kindrels hide in the dark ash scrub. Walk through it slowly.'],
    ['Emberroot is just west. Its mending house has the red roof.'],
  ]),
  T.folk('dawnstep-plain', 'dawnstep-traveller', 'Traveller', [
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
  T.folk('greatroot-fringe', 'greatroot-hiker', 'Hiker', [
    ['That wall of roots needs a grapple line. Rootgather is past it.'],
    ['Wild Kindrels hide in the ferns. The big trees keep it shady.'],
  ]),
  T.folk('heartwood', 'heartwood-traveller', 'Traveller', [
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
