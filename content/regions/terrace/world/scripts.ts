/**
 * Terrace Highlands scripts (track R2): the functional hand-over lines of the four item givers,
 * and the named, empty story hooks the story bible (track T12b) fills in later; every hook has an
 * empty script and a stable id. Track ENTRY-terrace added the towns' healers, shops and
 * townsfolk and the routes' travellers (`TERRACE_TOWNSFOLK`, `TERRACE_TRAVELLERS`).
 *
 * Content may import only contracts, so the trigger shapes mirror the script engine's
 * `TriggerDef` (an `interact` or an `enterArea` trigger); the game passes them as they are.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';

const region: RegionId = 'terrace';

export interface AreaTrigger {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId;
  once?: boolean;
  script: readonly EventCmd[];
}

const give = (speaker: string, line: string): readonly EventCmd[] => [{ cmd: 'say', speaker, lines: [line] }];

/** The four counters that hand over a traversal item (functional lines only). */
export const TERRACE_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'stepvale-rope-warden',
    on: 'interact',
    areaId: 'stepvale',
    target: 'rope-warden',
    region,
    script: give('Rope-warden', 'Take a grapple line from the rack. It climbs the cliff bands.'),
  },
  {
    id: 'mistcloister-cloister-monk',
    on: 'interact',
    areaId: 'mistcloister',
    target: 'cloister-monk',
    region,
    script: give('Monk', 'Take a lantern from the shelf. The cellars and caves are dark.'),
  },
  {
    id: 'saltstair-boat-hand',
    on: 'interact',
    areaId: 'saltstair',
    target: 'boat-hand',
    region,
    script: give('Boat-hand', 'Take a skiff from the rack. The lake is wide.'),
  },
  {
    id: 'dustwind-dune-trader',
    on: 'interact',
    areaId: 'dustwind-plateau',
    target: 'dune-trader',
    region,
    script: give('Trader', 'Take a pair of treads. The deep sand will not slow you.'),
  },
];

/** Story hooks: a town arrival for each town, the places the story bible names, the clue site and the venue. */
export const TERRACE_HOOKS: readonly (AreaTrigger | InteractTrigger)[] = [
  // Town arrivals.
  { id: 'terrace-arrive-barleygate', on: 'enterArea', areaId: 'barleygate', region, script: [] },
  { id: 'terrace-arrive-stepvale', on: 'enterArea', areaId: 'stepvale', region, script: [] },
  { id: 'terrace-arrive-mistcloister', on: 'enterArea', areaId: 'mistcloister', region, script: [] },
  { id: 'terrace-arrive-ropehang', on: 'enterArea', areaId: 'ropehang', region, script: [] },
  { id: 'terrace-arrive-saltstair', on: 'enterArea', areaId: 'saltstair', region, script: [] },
  { id: 'terrace-arrive-mirrormere', on: 'enterArea', areaId: 'mirrormere', region, script: [] },
  // Faction and story locations: the elder grove, the cave extraction site, the bridge village.
  {
    id: 'terrace-site-elder-grove',
    on: 'interact',
    areaId: 'mistcloister',
    target: 'elder-grove',
    region,
    script: [],
  },
  {
    id: 'terrace-site-extraction',
    on: 'interact',
    areaId: 'ice-caves',
    target: 'extraction-site',
    region,
    script: [],
  },
  {
    id: 'terrace-site-ropehang-bridge',
    on: 'interact',
    areaId: 'ropehang',
    target: 'bridge-sign',
    region,
    script: [],
  },
  // The clue site (the monastery's inner cellar).
  {
    id: 'terrace-clue-site',
    on: 'interact',
    areaId: 'monastery-cellars',
    target: 'clue-site',
    region,
    script: [],
  },
  // The championship venue.
  { id: 'terrace-venue-enter', on: 'enterArea', areaId: 'mirrormere-court', region, script: [] },
  {
    id: 'terrace-venue-dais',
    on: 'interact',
    areaId: 'mirrormere-court',
    target: 'venue-dais',
    region,
    script: [],
  },
];

const T = townsfolkFor(region);

/** Story flags the towns react to (`TR` in `../story/spine.ts`, written out: content imports contracts only). */
const KEEPERS_MET = 'terrace-keepers-met';
const EVACUATED = 'terrace-evacuated';
const STORY_DONE = 'terrace-story-done';

/**
 * Town services and townsfolk (track ENTRY-terrace): a healer and a shop in every town, and at
 * least six people in each, with short lines that say where things are and what to do next.
 * Track WD-terrace moved each healer into a mending house (red roof) and each clerk into a
 * store (blue roof), with tip givers inside. Lines that change switch on the region's own
 * story flags.
 */
export const TERRACE_TOWNSFOLK: readonly TownTrigger[] = [
  // Barleygate: the gate village.
  ...T.mendingHouse('barleygate', {
    greeting: ['Welcome to the mending house. Let me see your team.'],
    farewell: ['All rested. Rest here is always free.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          ['The Stepvale hall master waits you out.', 'Bring more than one Kindrel.'],
          ['Fire and Fighting types do well there.', 'Look for them in the barley past Stepvale.'],
        ],
      },
      {
        speaker: 'Resident',
        lines: [['Stepvale has a mending house too, west of its hall.', 'Rest there before you go in.']],
      },
    ],
  }),
  ...T.store('barleygate', {
    lines: [['Field Orbs for catching, salves for scrapes.', 'Stock up before the barley fields.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Wear a wild Kindrel down before you throw.', 'A tired one is far easier to catch.']],
      },
    ],
  }),
  T.folk('barleygate', 'gate-greeter', 'Gatewarden Pell', {
    flag: STORY_DONE,
    before: [
      ['The red roof right by the gate is the mending house.', 'Rest there free, any time.'],
      ['Stepvale is just east. Its hall is the first in the Highlands.'],
      ['Long battles there. Bring a full team and a Fire or Fighting type.'],
    ],
    after: [['The lake is going down, and the caves are cold again.', 'Safe travels, and come back soon.']],
  }),
  T.folk('barleygate', 'barley-farmer', 'Farmer', [
    ['Wild Kindrels hide in the tall barley east of Stepvale.'],
    ['Walk through the long grass and they’ll find you.'],
  ]),
  T.folk('barleygate', 'flag-weaver', 'Flag weaver', [
    ['Each flag on the ridge carries a wish for good weather.'],
    ['This year the weather isn’t listening.'],
  ]),
  T.folk('barleygate', 'youngster', 'Youngster', [
    ['I tried the Stepvale hall. The master just waits you out!'],
    ['My Kindrels got tired first. Bring more than one.'],
  ]),
  T.folk('barleygate', 'goat-herder', 'Goat herder', {
    flag: STORY_DONE,
    before: [['My goats won’t go up to the high pasture.', 'They say the snow is soft. Goats know.']],
    after: [['The goats went back up this morning.', 'The snow must be firm again.']],
  }),
  T.folk('barleygate', 'pilgrim', 'Pilgrim', [
    ['I’m walking to Mistcloister, the monastery in the clouds.'],
    ['You need a grapple line for the cliffs. Stepvale’s rope-warden has them.'],
  ]),
  T.folk('barleygate', 'old-climber', 'Old climber', {
    flag: EVACUATED,
    before: [['Forty years I’ve climbed here. Never seen the lake this high.']],
    after: [
      ['They moved Stepvale up the high walls when the dam cracked.', 'Everyone counted twice. That’s us.'],
    ],
  }),
  T.folk('barleygate', 'baker', 'Baker', [
    ['Barley bread, fresh from the steam pool ovens.'],
    ['The pool stays warm all year. Lately the whole valley does.'],
  ]),

  // Stepvale: the valley town and the first hall.
  ...T.mendingHouse('stepvale', {
    greeting: ['Hall bruises? Sit down. I’ll see to your team.'],
    farewell: ['Good as new. The hall is just across the square.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          ['I lost to the hall master twice.', 'Her Kindrels outlast a tired team.'],
          ['Swap in a fresh Kindrel before yours tire.', 'Then come back here and rest. It’s free.'],
        ],
      },
      {
        speaker: 'Resident',
        lines: [
          [
            'North to Mistcloister means climbing cliffs.',
            'The rope-warden on the square has grapple lines.',
          ],
        ],
      },
    ],
  }),
  ...T.store('stepvale', {
    lines: [['Orbs and salves here.', 'Grapple lines are at the rope-warden’s counter.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Salves for the long hall fights, I say.', 'Two or three, and use them early.']],
      },
    ],
  }),
  T.folk('stepvale', 'barley-farmer', 'Farmer', {
    flag: EVACUATED,
    before: [['The barley fields start just east of town.', 'Kindrels nest between the terrace walls.']],
    after: [
      ['The low terraces flooded. The barley will grow back.', 'The high fields are fine. Go and look.'],
    ],
  }),
  T.folk('stepvale', 'flag-weaver', 'Flag weaver', [
    ['Our hall teaches patience. The master outlasts you.'],
    ['Her team is Grass and Normal types. Fire and Fighting do well.'],
  ]),
  T.folk('stepvale', 'old-climber', 'Rope climber', [
    ['Cliff bands block the way north. You climb them with a grapple line.'],
    ['Ask the rope-warden at the counter, south of the square.'],
  ]),
  T.folk('stepvale', 'youngster', 'Youngster', [
    ['Did you see the hall master? She never hurries.'],
    ['Pace your team. Rest when you must, and wait for your moment.'],
  ]),
  T.folk('stepvale', 'hall-watcher', 'Hall fan', {
    flag: KEEPERS_MET,
    before: [['After the hall, go north to Mistcloister.', 'The keepers there know the mountain best.']],
    after: [['You met the keepers? Then you know more than me.', 'The ice caves are past the icefall pass.']],
  }),
  T.folk('stepvale', 'miller', 'Miller', [
    ['The south road goes down the old aqueduct to Saltstair.'],
    ['There’s a hall there too, and boats on the lake.'],
  ]),
  T.folk('stepvale', 'granny-oda', 'Granny Oda', {
    flag: STORY_DONE,
    before: [['Warm air in winter. It isn’t right.', 'My knees always know when the snow will come.']],
    after: [['My knees say snow next week. Proper snow.', 'Thank you, dear.']],
  }),

  // Mistcloister: the monastery in the cloud forest.
  ...T.mendingHouse('mistcloister', {
    greeting: ['Rest a while. The keepers say every journey needs one.'],
    farewell: ['Rested. Walk on slowly; the mist is thick today.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          ['The cellars under the monastery are pitch dark.', 'The monk at the counter gives out lanterns.'],
        ],
      },
      {
        speaker: 'Resident',
        lines: [['The hall here trains Fighting types.', 'Psychic and Air types answer them well.']],
      },
    ],
  }),
  ...T.store('mistcloister', {
    lines: [['Lanterns are free from the monk. Orbs and salves cost a little.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [
          ['Cloud ferns south of here hide wild Kindrels.', 'Some only come out at night. Look twice.'],
        ],
      },
    ],
  }),
  T.folk('mistcloister', 'prayer-novice', 'Novice', {
    flag: KEEPERS_MET,
    before: [['Keeper Varrow sits by the elder grove sign, in the square.', 'Speak to him.']],
    after: [['The keeper asked you to visit the ice caves.', 'Take a lantern first. It’s dark in there.']],
  }),
  T.folk('mistcloister', 'tea-monk', 'Monk', [
    ['Our hall trains Fighting types. Mind over muscle, they say.'],
    ['Psychic and Air types answer them well.'],
  ]),
  T.folk('mistcloister', 'pilgrim', 'Pilgrim', [
    ['I made it! Took me three days from Barleygate.'],
    ['The cellars under the monastery go deep. Bring a light.'],
  ]),
  T.folk('mistcloister', 'bell-ringer', 'Bell ringer', {
    flag: STORY_DONE,
    before: [
      ['I ring the bell at dawn. The Elder used to stir at the sound.', 'Lately it tosses all night.'],
    ],
    after: [['The Elder sleeps soundly again. So do the bells.']],
  }),
  T.folk('mistcloister', 'herbalist', 'Herbalist', [
    [
      'Cloud ferns grow in the forest south of here.',
      'Wild Kindrels hide in them. Some only come out at night.',
    ],
  ]),
  T.folk('mistcloister', 'lamplighter', 'Lamplighter', [
    ['East is Ropehang, the bridge village.', 'Its rope bridge crosses the gorge. Hold on tight.'],
  ]),
  T.folk('mistcloister', 'wood-carver', 'Wood carver', [
    ['I carve the Elder for pilgrims. Four hundred winters old, it is.'],
    ['Nobody has seen its face in years. I guess.'],
  ]),

  // Ropehang: the bridge village over the gorge.
  ...T.mendingHouse('ropehang', {
    greeting: ['Windburn? I’ll look after them.'],
    farewell: ['Done. Keep your scarf on, and your team close.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          ['The hall here fights two against two.', 'Train a pair that cover each other.'],
          ['Electric and Rock types hit the Air Kindrels hard.'],
        ],
      },
      {
        speaker: 'Resident',
        lines: [
          ['Over the bridge, Cinder Gorge is hot as an oven.', 'Rest here first; the next bed is far.'],
        ],
      },
    ],
  }),
  ...T.store('ropehang', {
    lines: [['Last shop before the gorge. Salves sell fast here.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [
          ['Water Kindrels make short work of the fire hall.', 'Catch one before you cross the bridge.'],
        ],
      },
    ],
  }),
  T.folk('ropehang', 'rope-maker', 'Rope maker', {
    flag: EVACUATED,
    before: [['I make the bridge ropes. Every strand checked twice.']],
    after: [
      ['The ropes held every basket when the dam cracked.', 'Every one. I checked them three times after.'],
    ],
  }),
  T.folk('ropehang', 'bridge-runner', 'Youngster', [
    ['The hall here fights in pairs! Two Kindrels each side.'],
    ['Air types, mostly. Electric and Rock hit them hard.'],
  ]),
  T.folk('ropehang', 'goat-herder', 'Goat herder', [
    ['East over the bridge is Cinder Gorge. It’s hot as an oven.'],
    ['Fire Kindrels live there, and the fire hall.'],
  ]),
  T.folk('ropehang', 'wind-reader', 'Wind reader', [
    ['Wind from the gorge today. Warm wind, from the ice caves side.'],
    ['Wind shouldn’t be warm up here.'],
  ]),
  T.folk('ropehang', 'spring-keeper', 'Spring keeper', [
    ['The hot spring is for soaking, not for Kindrels to swim in.'],
    ['Well. Mostly not.'],
  ]),
  T.folk('ropehang', 'basket-weaver', 'Basket weaver', [
    ['I weave the bridge baskets. They carry goats, grain and grannies.'],
  ]),
  T.folk('ropehang', 'retired-warden', 'Retired warden', {
    flag: STORY_DONE,
    before: [['The ice dam above Mirrormere is old. I don’t trust it.']],
    after: [['They drained the lake slow and careful. Good work.']],
  }),

  // Saltstair: the lake harbour.
  ...T.mendingHouse('saltstair', {
    greeting: ['Off the boat? Let your team rest here.'],
    farewell: ['All better. Mind the slippery steps by the quay.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [['The hall master here copies your last plan.', 'Change it every turn to stay ahead.']],
      },
      {
        speaker: 'Resident',
        lines: [
          ['The boat-hand at the quay counter lends skiffs.', 'Water Kindrels swim just off the steps.'],
        ],
      },
    ],
  }),
  ...T.store('saltstair', {
    lines: [['Orbs, salves and dried fish. The fish is for you, not the Kindrels.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['North, up the old aqueduct, is Stepvale.', 'Metal and Rock Kindrels live in the shingle.']],
      },
    ],
  }),
  T.folk('saltstair', 'net-mender', 'Net mender', [
    ['Water Kindrels swim off the quay. You need a skiff to reach them.'],
    ['The boat-hand at the quay counter lends skiffs.'],
  ]),
  T.folk('saltstair', 'pier-fisher', 'Fisher', {
    flag: STORY_DONE,
    before: [['The lake rose past my old mooring post.', 'I tie up to a tree now.']],
    after: [['The water’s back down. I found my old post!']],
  }),
  T.folk('saltstair', 'salt-raker', 'Salt raker', [
    ['Our hall master copies your last plan and does it better.'],
    ['Change your plan every turn. That’s my tip.'],
  ]),
  T.folk('saltstair', 'youngster', 'Youngster', [
    ['North, up the aqueduct, is Stepvale. That’s where most start.'],
  ]),
  T.folk('saltstair', 'ferry-captain', 'Ferry captain', [
    ['No ferry to Mirrormere this season. The glacier lake is too wild.'],
    ['You’ll have to go the long way, over the icefall pass.'],
  ]),
  T.folk('saltstair', 'lake-watcher', 'Lake watcher', [
    ['I count the steps the water covers. Three more since spring.'],
  ]),

  // Mirrormere: the snow town by the championship court.
  ...T.mendingHouse('mirrormere', {
    greeting: ['Cold paws? Come in by the stove.'],
    farewell: ['Warm and ready. Good luck at the court.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [['The court bracket is long.', 'Bring a full team and plenty of salves.']],
      },
      {
        speaker: 'Resident',
        lines: [['The ice caves off the glacier lake are dark.', 'Take a lantern, and rest here after.']],
      },
    ],
  }),
  ...T.store('mirrormere', {
    lines: [['Last shop before the court. Stock up; the bracket is long.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['The ice hall is east of the icefall pass.', 'Fire and Fighting types melt through it.']],
      },
    ],
  }),
  T.folk('mirrormere', 'ice-fisher', 'Ice fisher', [
    ['I fish through a hole in the ice. Ice Kindrels watch me do it.'],
  ]),
  T.folk('mirrormere', 'skater', 'Skater', [
    ['The court is north, up the road. The championship is held there.'],
    ['It opens once the valley’s trouble is over.'],
  ]),
  T.folk('mirrormere', 'snow-sweeper', 'Snow sweeper', {
    flag: STORY_DONE,
    before: [['The snow melts by noon now. I sweep slush.']],
    after: [['Proper snow again. I’ve never been so glad to sweep.']],
  }),
  T.folk('mirrormere', 'court-fan', 'Court fan', [
    ['Sixty-four trainers, one bracket. Then the High Council.'],
  ]),
  T.folk('mirrormere', 'glacier-guide', 'Glacier guide', [
    ['The ice caves open off the glacier lake, to the south.'],
    ['Bring a lantern and warm clothes.'],
  ]),
  T.folk('mirrormere', 'tea-brewer', 'Tea brewer', [['Butter tea. It tastes odd, and it keeps you warm.']]),
];

/** Travellers on the routes: a tip each, not a battle. */
export const TERRACE_TRAVELLERS: readonly TownTrigger[] = [
  T.folk('barley-terraces', 'barley-herder', 'Herder', [
    ['The low fields, past the ledges, hold Fire and Fighting Kindrels.'],
    ['Good ones for the Stepvale hall.'],
  ]),
  T.folk('barley-terraces', 'route-climber', 'Hiker', [
    ['The ledges drop one way only. Take the stone stairs back up.'],
  ]),
  T.folk('prayer-flag-ridge', 'pilgrim', 'Pilgrim', [
    ['Mistcloister is north, up the cliff and through the cloud forest.'],
    ['You need a grapple line for the cliff.'],
  ]),
  T.folk('prayer-flag-ridge', 'kite-flyer', 'Kite flyer', [
    ['Dragon Kindrels ride the wind on this ridge. Look in the flag grass.'],
  ]),
  T.folk('broken-aqueduct', 'stonemason', 'Stonemason', [
    ['This aqueduct carried water to Stepvale long ago.'],
    ['Metal and Rock Kindrels live in the shingle now.'],
  ]),
  T.folk('cloudwood', 'forager', 'Forager', [
    ['The monastery is north. The hatch here leads to its cellars.'],
    ['Dark down there. Get a lantern from the monks first.'],
  ]),
  T.folk('icefall-pass', 'ice-climber', 'Ice climber', [
    ['The ice caves are west, under the frozen falls. Take a lantern.'],
    ['The ice hall is east. Fire and Fighting melt through it.'],
  ]),
  T.folk('cinder-gorge', 'ember-trader', 'Traveller', [
    ['South is the Dustwind Plateau. Deep sand there.'],
    ['A trader on the plateau hands out treads for it.'],
  ]),
  T.folk('dustwind-plateau', 'caravan-scout', 'Caravan scout', [
    ['Water Kindrels make short work of the fire hall up north.'],
  ]),
  T.folk('glacier-lake', 'glacier-guide', 'Glacier guide', [
    ['Mirrormere is north, across the lake. You need a skiff.'],
    ['The cave stair is on the south-east shore.'],
  ]),
];
