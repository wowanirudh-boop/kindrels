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
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';

/** The hall trials (track LEADERS-terrace), re-exported so the region loader picks them up. */
export { TERRACE_HALL_TRIALS } from './hall-trials';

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

/** The crests, in hall order (track NPC-REGION): townsfolk react to them. */
const CREST_STEPVALE = hallWon('terrace-stepvale');
const CREST_MISTCLOISTER = hallWon('terrace-mistcloister');
const CREST_ROPEHANG = hallWon('terrace-ropehang');
const CREST_SALTSTAIR = hallWon('terrace-saltstair');

/**
 * Town services and townsfolk (track ENTRY-terrace): a healer and a shop in every town, and at
 * least six people in each, with short lines that say where things are and what to do next.
 * Track WD-terrace moved each healer into a mending house (red roof) and each clerk into a
 * store (blue roof), with tip givers inside. Lines that change switch on the region's own
 * story flags. Track NPC-REGION gave every person a name of their own and made many of them
 * react to the crests and the story (`react(...)`: the last step whose flag holds wins).
 */
export const TERRACE_TOWNSFOLK: readonly TownTrigger[] = [
  // Barleygate: the gate village.
  ...T.mendingHouse('barleygate', {
    greeting: ['Welcome to the mending house. Let me see your team.'],
    farewell: ['All rested. Rest here is always free.'],
    folk: [
      {
        speaker: 'Visiting farmer Ansel',
        lines: [
          ['The Stepvale hall master waits you out.', 'Bring more than one Kindrel.'],
          ['Fire and Fighting types do well there.', 'Look for them in the barley past Stepvale.'],
        ],
      },
      {
        speaker: 'Neighbour Kesi',
        lines: [['Stepvale has a mending house too, west of its hall.', 'Rest there before you go in.']],
      },
    ],
  }),
  ...T.store('barleygate', {
    lines: [['Field Orbs for catching, salves for scrapes.', 'Stock up before the barley fields.']],
    folk: [
      {
        speaker: 'Shopper Lune',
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
  T.folk(
    'barleygate',
    'barley-farmer',
    'Farmer Jory',
    react(
      {
        lines: [
          ['Wild Kindrels hide in the tall barley east of Stepvale.'],
          ['Walk through the long grass and they’ll find you.'],
        ],
      },
      {
        flag: CREST_STEPVALE,
        emote: '!',
        lines: [['Marta’s crest on your bag! She never loses.', 'Well. Hardly ever.']],
      },
      { flag: STORY_DONE, lines: [['Cool air again. The barley stands up straight.']] },
    ),
  ),
  T.folk(
    'barleygate',
    'youngster',
    'Young Tam',
    react(
      {
        lines: [
          ['I tried the Stepvale hall. The master just waits you out!'],
          ['My Kindrels got tired first. Bring more than one.'],
        ],
      },
      {
        flag: CREST_STEPVALE,
        emote: '!',
        lines: [['You beat her? How? Tell me everything!', 'No, wait. I’ll work it out myself.']],
      },
      {
        flag: CREST_MISTCLOISTER,
        lines: [['Two crests! I’m still on zero.', 'But I’m training every day.']],
      },
    ),
  ),
  T.folk(
    'barleygate',
    'goat-herder',
    'Goat herder Bram',
    react(
      { lines: [['My goats won’t go up to the high pasture.', 'They say the snow is soft. Goats know.']] },
      { flag: EVACUATED, lines: [['The goats knew. They always know first.']] },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The goats went back up this morning.', 'The snow must be firm again.']],
      },
    ),
  ),
  T.folk(
    'barleygate',
    'pilgrim',
    'Pilgrim Oswin',
    react(
      {
        lines: [
          ['I’m walking to Mistcloister, the monastery in the clouds.'],
          ['You need a grapple line for the cliffs. Stepvale’s rope-warden has them.'],
        ],
      },
      {
        flag: KEEPERS_MET,
        lines: [['You met the keepers before me!', 'Tell them Oswin is on his way. Slowly.']],
      },
    ),
  ),
  T.folk(
    'barleygate',
    'old-climber',
    'Old climber Hest',
    react(
      { lines: [['Forty years I’ve climbed here. Never seen the lake this high.']] },
      {
        flag: EVACUATED,
        emote: '!',
        lines: [
          [
            'They moved Stepvale up the high walls when the dam cracked.',
            'Everyone counted twice. That’s us.',
          ],
        ],
      },
      { flag: STORY_DONE, lines: [['The lake is falling a hand a day.', 'I measure it with my stick.']] },
    ),
  ),
  T.folk(
    'barleygate',
    'baker',
    'Baker Rue',
    react(
      {
        lines: [
          ['Barley bread, fresh from the steam pool ovens.'],
          ['The pool stays warm all year. Lately the whole valley does.'],
        ],
      },
      {
        flag: CREST_STEPVALE,
        lines: [['A crest! I’ll bake a crest-shaped loaf.', 'It will look like a lump. Sorry.']],
      },
      { flag: STORY_DONE, lines: [['The steam pool is the only warm thing now.', 'As it should be.']] },
    ),
  ),

  // Stepvale: the valley town and the first hall.
  ...T.mendingHouse('stepvale', {
    greeting: ['Hall bruises? Sit down. I’ll see to your team.'],
    farewell: ['Good as new. The hall is just across the square.'],
    folk: [
      {
        speaker: 'Bruised trainer Kel',
        lines: react(
          {
            lines: [
              ['I lost to the hall master twice.', 'Her Kindrels outlast a tired team.'],
              ['Swap in a fresh Kindrel before yours tire.', 'Then come back here and rest. It’s free.'],
            ],
          },
          {
            flag: CREST_STEPVALE,
            emote: '!',
            lines: [['You won? Then there’s hope for me.', 'Third time lucky.']],
          },
        ),
      },
      {
        speaker: 'Resident Ora',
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
        speaker: 'Shopper Dagny',
        lines: [['Salves for the long hall fights, I say.', 'Two or three, and use them early.']],
      },
    ],
  }),
  T.folk(
    'stepvale',
    'barley-farmer',
    'Farmer Edda',
    react(
      { lines: [['The barley fields start just east of town.', 'Kindrels nest between the terrace walls.']] },
      {
        flag: CREST_STEPVALE,
        lines: [['Marta farms the top terrace when she isn’t in the hall.', 'Now she’ll farm in a huff.']],
      },
      {
        flag: EVACUATED,
        lines: [
          ['The low terraces flooded. The barley will grow back.', 'The high fields are fine. Go and look.'],
        ],
      },
    ),
  ),
  T.folk(
    'stepvale',
    'flag-weaver',
    'Weaver Lisbet',
    react(
      {
        lines: [
          ['Our hall teaches patience. The master outlasts you.'],
          ['Her team is Grass and Normal types. Fire and Fighting do well.'],
        ],
      },
      {
        flag: CREST_STEPVALE,
        emote: '!',
        lines: [['I’ll weave your name into the next flag.', 'The first crest of the year!']],
      },
    ),
  ),
  T.folk('stepvale', 'old-climber', 'Rope climber Fenn', [
    ['Cliff bands block the way north. You climb them with a grapple line.'],
    ['Ask the rope-warden at the counter, south of the square.'],
  ]),
  T.folk(
    'stepvale',
    'youngster',
    'Young Mabli',
    react(
      {
        lines: [
          ['Did you see the hall master? She never hurries.'],
          ['Pace your team. Rest when you must, and wait for your moment.'],
        ],
      },
      { flag: CREST_STEPVALE, emote: '!', lines: [['You waited for your moment! I saw it!']] },
    ),
  ),
  T.folk(
    'stepvale',
    'hall-watcher',
    'Hall fan Corra',
    react(
      { lines: [['After the hall, go north to Mistcloister.', 'The keepers there know the mountain best.']] },
      {
        flag: CREST_STEPVALE,
        lines: [
          ['One crest down! The Mistcloister hall is next.', 'North, up the ridge and through the clouds.'],
        ],
      },
      {
        flag: KEEPERS_MET,
        lines: [
          ['You met the keepers? Then you know more than me.', 'The ice caves are past the icefall pass.'],
        ],
      },
    ),
  ),
  T.folk(
    'stepvale',
    'miller',
    'Miller Aldo',
    react(
      {
        lines: [
          ['The south road goes down the old aqueduct to Saltstair.'],
          ['There’s a hall there too, and boats on the lake.'],
        ],
      },
      {
        flag: EVACUATED,
        lines: [['The mill wheel ran backwards when the water rose.', 'Never seen that before.']],
      },
      { flag: STORY_DONE, lines: [['The wheel turns the right way again.', 'Flour by Friday.']] },
    ),
  ),
  T.folk(
    'stepvale',
    'granny-oda',
    'Granny Oda',
    react(
      { lines: [['Warm air in winter. It isn’t right.', 'My knees always know when the snow will come.']] },
      { flag: CREST_STEPVALE, lines: [['Marta’s crest? Good. That girl needs a loss now and then.']] },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['My knees say snow next week. Proper snow.', 'Thank you, dear.']],
      },
    ),
  ),

  // Mistcloister: the monastery in the cloud forest.
  ...T.mendingHouse('mistcloister', {
    greeting: ['Rest a while. The keepers say every journey needs one.'],
    farewell: ['Rested. Walk on slowly; the mist is thick today.'],
    folk: [
      {
        speaker: 'Visiting scribe Hal',
        lines: [
          ['The cellars under the monastery are pitch dark.', 'The monk at the counter gives out lanterns.'],
        ],
      },
      {
        speaker: 'Brother Ewan',
        lines: [['The hall here trains Fighting types.', 'Psychic and Air types answer them well.']],
      },
    ],
  }),
  ...T.store('mistcloister', {
    lines: [['Lanterns are free from the monk. Orbs and salves cost a little.']],
    folk: [
      {
        speaker: 'Shopper Pia',
        lines: [
          ['Cloud ferns south of here hide wild Kindrels.', 'Some only come out at night. Look twice.'],
        ],
      },
    ],
  }),
  T.folk(
    'mistcloister',
    'prayer-novice',
    'Novice Ari',
    react(
      { lines: [['Keeper Varrow sits by the elder grove sign, in the square.', 'Speak to him.']] },
      {
        flag: KEEPERS_MET,
        lines: [
          ['The keeper asked you to visit the ice caves.', 'Take a lantern first. It’s dark in there.'],
        ],
      },
      { flag: STORY_DONE, lines: [['The keeper smiled today. I’ve never seen that.']] },
    ),
  ),
  T.folk(
    'mistcloister',
    'tea-monk',
    'Tea monk Doro',
    react(
      {
        lines: [
          ['Our hall trains Fighting types. Mind over muscle, they say.'],
          ['Psychic and Air types answer them well.'],
        ],
      },
      {
        flag: CREST_MISTCLOISTER,
        emote: '!',
        lines: [['Sorrel lost? Then I owe the cook a week of dishes.']],
      },
    ),
  ),
  T.folk('mistcloister', 'pilgrim', 'Pilgrim Wenda', [
    ['I made it! Took me three days from Barleygate.'],
    ['The cellars under the monastery go deep. Bring a light.'],
  ]),
  T.folk(
    'mistcloister',
    'bell-ringer',
    'Bell ringer Olek',
    react(
      {
        lines: [
          ['I ring the bell at dawn. The Elder used to stir at the sound.', 'Lately it tosses all night.'],
        ],
      },
      { flag: KEEPERS_MET, lines: [['The keepers trust you. So will I.', 'Ring the bell once, for luck.']] },
      { flag: STORY_DONE, emote: '♪', lines: [['The Elder sleeps soundly again. So do the bells.']] },
    ),
  ),
  T.folk('mistcloister', 'herbalist', 'Herbalist Juno', [
    [
      'Cloud ferns grow in the forest south of here.',
      'Wild Kindrels hide in them. Some only come out at night.',
    ],
  ]),
  T.folk('mistcloister', 'lamplighter', 'Lamplighter Bex', [
    ['East is Ropehang, the bridge village.', 'Its rope bridge crosses the gorge. Hold on tight.'],
  ]),
  T.folk('mistcloister', 'wood-carver', 'Wood carver Arno', [
    ['I carve the Elder for pilgrims. Four hundred winters old, it is.'],
    ['Nobody has seen its face in years. I guess.'],
  ]),

  // Ropehang: the bridge village over the gorge.
  ...T.mendingHouse('ropehang', {
    greeting: ['Windburn? I’ll look after them.'],
    farewell: ['Done. Keep your scarf on, and your team close.'],
    folk: [
      {
        speaker: 'Visiting climber Sten',
        lines: [
          ['The hall here fights two against two.', 'Train a pair that cover each other.'],
          ['Electric and Rock types hit the Air Kindrels hard.'],
        ],
      },
      {
        speaker: 'Resident Yara',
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
        speaker: 'Shopper Gil',
        lines: [
          ['Water Kindrels make short work of the fire hall.', 'Catch one before you cross the bridge.'],
        ],
      },
    ],
  }),
  T.folk(
    'ropehang',
    'rope-maker',
    'Rope maker Dunn',
    react(
      { lines: [['I make the bridge ropes. Every strand checked twice.']] },
      {
        flag: EVACUATED,
        emote: '!',
        lines: [
          [
            'The ropes held every basket when the dam cracked.',
            'Every one. I checked them three times after.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'ropehang',
    'bridge-runner',
    'Bridge runner Kip',
    react(
      {
        lines: [
          ['The hall here fights in pairs! Two Kindrels each side.'],
          ['Air types, mostly. Electric and Rock hit them hard.'],
        ],
      },
      {
        flag: CREST_ROPEHANG,
        emote: '!',
        lines: [['You beat Wil in pairs? I’ll race you over the bridge!']],
      },
    ),
  ),
  T.folk('ropehang', 'goat-herder', 'Goat herder Isolde', [
    ['East over the bridge is Cinder Gorge. It’s hot as an oven.'],
    ['Fire Kindrels live there, and the fire hall.'],
  ]),
  T.folk(
    'ropehang',
    'wind-reader',
    'Wind reader Saul',
    react(
      {
        lines: [
          ['Wind from the gorge today. Warm wind, from the ice caves side.'],
          ['Wind shouldn’t be warm up here.'],
        ],
      },
      { flag: STORY_DONE, lines: [['Cold wind from the caves today.', 'Good. Cold is right.']] },
    ),
  ),
  T.folk('ropehang', 'spring-keeper', 'Spring keeper Mae', [
    ['The hot spring is for soaking, not for Kindrels to swim in.'],
    ['Well. Mostly not.'],
  ]),
  T.folk('ropehang', 'basket-weaver', 'Basket weaver Rook', [
    ['I weave the bridge baskets. They carry goats, grain and grannies.'],
  ]),
  T.folk(
    'ropehang',
    'retired-warden',
    'Retired warden Holt',
    react(
      { lines: [['The ice dam above Mirrormere is old. I don’t trust it.']] },
      { flag: EVACUATED, lines: [['I said it. I said that dam was old.', 'I take no joy in it.']] },
      { flag: STORY_DONE, lines: [['They drained the lake slow and careful. Good work.']] },
    ),
  ),

  // Saltstair: the lake harbour.
  ...T.mendingHouse('saltstair', {
    greeting: ['Off the boat? Let your team rest here.'],
    farewell: ['All better. Mind the slippery steps by the quay.'],
    folk: [
      {
        speaker: 'Boat passenger Leda',
        lines: [['The hall master here copies your last plan.', 'Change it every turn to stay ahead.']],
      },
      {
        speaker: 'Resident Tobias',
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
        speaker: 'Shopper Marit',
        lines: [['North, up the old aqueduct, is Stepvale.', 'Metal and Rock Kindrels live in the shingle.']],
      },
    ],
  }),
  T.folk(
    'saltstair',
    'pier-fisher',
    'Fisher Odo',
    react(
      { lines: [['The lake rose past my old mooring post.', 'I tie up to a tree now.']] },
      { flag: EVACUATED, lines: [['The tree I tied to is under water now.', 'I tie up to a taller tree.']] },
      { flag: STORY_DONE, emote: '♪', lines: [['The water’s back down. I found my old post!']] },
    ),
  ),
  T.folk(
    'saltstair',
    'salt-raker',
    'Salt raker Ulf',
    react(
      {
        lines: [
          ['Our hall master copies your last plan and does it better.'],
          ['Change your plan every turn. That’s my tip.'],
        ],
      },
      { flag: CREST_SALTSTAIR, emote: '!', lines: [['Corin beaten! He’ll be copying you for weeks.']] },
    ),
  ),
  T.folk('saltstair', 'youngster', 'Young Sela', [
    ['North, up the aqueduct, is Stepvale. That’s where most start.'],
  ]),
  T.folk('saltstair', 'ferry-captain', 'Captain Rask', [
    ['No ferry to Mirrormere this season. The glacier lake is too wild.'],
    ['You’ll have to go the long way, over the icefall pass.'],
  ]),
  T.folk(
    'saltstair',
    'lake-watcher',
    'Lake watcher Pirjo',
    react(
      { lines: [['I count the steps the water covers. Three more since spring.']] },
      { flag: EVACUATED, emote: '!', lines: [['Seven steps in one night. Seven!']] },
      {
        flag: STORY_DONE,
        lines: [['Two steps back above water. Then three.', 'I like this kind of counting.']],
      },
    ),
  ),

  // Mirrormere: the snow town by the championship court.
  ...T.mendingHouse('mirrormere', {
    greeting: ['Cold paws? Come in by the stove.'],
    farewell: ['Warm and ready. Good luck at the court.'],
    folk: [
      {
        speaker: 'Court hopeful Dax',
        lines: [['The court bracket is long.', 'Bring a full team and plenty of salves.']],
      },
      {
        speaker: 'Resident Signe',
        lines: [['The ice caves off the glacier lake are dark.', 'Take a lantern, and rest here after.']],
      },
    ],
  }),
  ...T.store('mirrormere', {
    lines: [['Last shop before the court. Stock up; the bracket is long.']],
    folk: [
      {
        speaker: 'Shopper Ottilie',
        lines: [['The ice hall is east of the icefall pass.', 'Fire and Fighting types melt through it.']],
      },
    ],
  }),
  T.folk(
    'mirrormere',
    'skater',
    'Skater Lumi',
    react(
      {
        lines: [
          ['The court is north, up the road. The championship is held there.'],
          ['It opens once the valley’s trouble is over.'],
        ],
      },
      { flag: STORY_DONE, emote: '!', lines: [['The court is open! Go on, the bracket is waiting.']] },
    ),
  ),
  T.folk(
    'mirrormere',
    'snow-sweeper',
    'Snow sweeper Birk',
    react(
      { lines: [['The snow melts by noon now. I sweep slush.']] },
      { flag: STORY_DONE, emote: '♪', lines: [['Proper snow again. I’ve never been so glad to sweep.']] },
    ),
  ),
  T.folk(
    'mirrormere',
    'court-fan',
    'Court fan Nils',
    react(
      { lines: [['Sixty-four trainers, one bracket. Then the High Council.']] },
      {
        flag: CREST_SALTSTAIR,
        emote: '!',
        lines: [['Six crests? You’re in the bracket for sure.', 'I’ll cheer loud.']],
      },
    ),
  ),
  T.folk('mirrormere', 'glacier-guide', 'Glacier guide Runa', [
    ['The ice caves open off the glacier lake, to the south.'],
    ['Bring a lantern and warm clothes.'],
  ]),
  T.folk('mirrormere', 'tea-brewer', 'Tea brewer Solveig', [
    ['Butter tea. It tastes odd, and it keeps you warm.'],
  ]),
];

/** Travellers on the routes: a tip each, not a battle. */
export const TERRACE_TRAVELLERS: readonly TownTrigger[] = [
  T.folk(
    'barley-terraces',
    'barley-herder',
    'Herder Mats',
    react(
      {
        lines: [
          ['The low fields, past the ledges, hold Fire and Fighting Kindrels.'],
          ['Good ones for the Stepvale hall.'],
        ],
      },
      {
        flag: CREST_STEPVALE,
        lines: [['Crest won already? Then the ridge north is yours.', 'Mind the wind up there.']],
      },
    ),
  ),
  T.folk('barley-terraces', 'route-climber', 'Hiker Jonna', [
    ['The ledges drop one way only. Take the stone stairs back up.'],
  ]),
  T.folk('prayer-flag-ridge', 'pilgrim', 'Pilgrim Fausta', [
    ['Mistcloister is north, up the cliff and through the cloud forest.'],
    ['You need a grapple line for the cliff.'],
  ]),
  T.folk('prayer-flag-ridge', 'kite-flyer', 'Kite flyer Ren', [
    ['Dragon Kindrels ride the wind on this ridge. Look in the flag grass.'],
  ]),
  T.folk('broken-aqueduct', 'stonemason', 'Stonemason Grete', [
    ['This aqueduct carried water to Stepvale long ago.'],
    ['Metal and Rock Kindrels live in the shingle now.'],
  ]),
  T.folk('cloudwood', 'forager', 'Forager Lark', [
    ['The monastery is north. The hatch here leads to its cellars.'],
    ['Dark down there. Get a lantern from the monks first.'],
  ]),
  T.folk('icefall-pass', 'ice-climber', 'Ice climber Vik', [
    ['The ice caves are west, under the frozen falls. Take a lantern.'],
    ['The ice hall is east. Fire and Fighting melt through it.'],
  ]),
  T.folk('cinder-gorge', 'ember-trader', 'Ember trader Cato', [
    ['South is the Dustwind Plateau. Deep sand there.'],
    ['A trader on the plateau hands out treads for it.'],
  ]),
  T.folk('dustwind-plateau', 'caravan-scout', 'Caravan scout Nima', [
    ['Water Kindrels make short work of the fire hall up north.'],
  ]),
  T.folk('glacier-lake', 'glacier-guide', 'Lake guide Brann', [
    ['Mirrormere is north, across the lake. You need a skiff.'],
    ['The cave stair is on the south-east shore.'],
  ]),
];

// NPC-REGION: living NPCs ----------------------------------------------------------------------
// Track NPC-REGION (planning/npc-terrace/STATUS.md): gifts, the status tutor, the side quest
// and the folk who became gift givers. Pickups and wanderers live in the area files.

/** The side quest: a flag weaver in Barleygate worries about her brother on the ridge. */
export const FLAG_TENDER_QUEST = sideQuest(region, {
  id: 'ridge-word',
  title: 'Word from the ridge',
  giver: { area: 'barleygate', npc: 'flag-weaver', speaker: 'Flag weaver Sefa' },
  ask: [
    ['My brother Emeric tends the flags on Prayer-Flag Ridge.', 'He hasn’t sent word in a month.'],
    ['Could you find him on the ridge, west of the path?', 'Just see that he’s well.'],
  ],
  reminder: [['Any word from Emeric? He’s on the ridge,', 'on the west side, near the flag grass.']],
  find: {
    kind: 'talk',
    area: 'prayer-flag-ridge',
    npc: 'flag-tender',
    speaker: 'Flag tender Emeric',
    lines: [
      ['Sefa sent you? Oh, I forgot to write again.'],
      ['Tell her I’m well, and the flags are flying.', 'And tell her I miss her bread.'],
    ],
    otherwise: [['I tend the wish flags. Wind wears them thin.', 'Every one carries someone’s hope.']],
    label: 'Find Sefa’s brother Emeric on Prayer-Flag Ridge.',
  },
  returnLabel: 'Tell Sefa in Barleygate that Emeric is well.',
  thanks: [['He’s well? And he misses my bread? Ha!', 'Take this. I wove it from goat wool.']],
  reward: { item: 'wool-scarf', qty: 1 },
  after: [['A scarf keeps frostbite off its holder.', 'You’ll want it up in the snow.']],
});

/** The region's side quests (the region loader reads `*_QUESTS`). */
export const TERRACE_QUESTS = [FLAG_TENDER_QUEST.quest];
/** The quest giver and the person on the ridge. */
export const TERRACE_QUEST_FOLK: readonly TownTrigger[] = [...FLAG_TENDER_QUEST.triggers];

/** Gifts, the status tutor and folk whose whole script is a gift. */
export const TERRACE_NPC_LIFE: readonly TownTrigger[] = [
  // Barleygate, the first town: orbs, salves and a battle item, and the status tutor.
  T.gift('barleygate', 'seed-keeper', 'Seed keeper Alma', {
    before: [['A new trainer! Every one who passes my gate', 'gets a handful of orbs. Here.']],
    item: 'field-orb',
    qty: 5,
    after: [['Wear a wild Kindrel down first.', 'Then the orb holds it much better.']],
  }),
  T.gift('barleygate', 'salve-aunt', 'Aunt Brisa', {
    before: [['You look like you’ll get scraped up.', 'Take these salves. No arguing.']],
    item: 'mending-salve',
    qty: 3,
    after: [['A salve heals a third of a Kindrel’s health.', 'Use one before things get bad.']],
  }),
  T.gift('barleygate', 'runner', 'Runner Tavi', {
    before: [['I run the barley path every morning.', 'This draught keeps my legs going. Have one.']],
    item: 'stamina-draught',
    qty: 2,
    after: [['A stamina draught works in battle only.', 'Drink it when your Kindrel is out of puff.']],
  }),
  T.folk('barleygate', 'herbalist', 'Herbalist Maud', [
    ['I treat Kindrels with odd ailments. Want a lesson?'],
    ['A burn hurts each turn and weakens physical hits.', 'Frostbite hurts too, and weakens special moves.'],
    ['Poison hurts a fair bit each turn.', 'Venom starts small and gets worse every turn.'],
    ['Paralysis can stop a Kindrel from acting.', 'Sleep stops it for one to three turns.'],
    ['Clearwater Drops cure any of these.', 'So does a rest in the mending house.'],
  ]),

  // Stepvale: a gift for the first crest.
  T.gift('stepvale', 'harvest-elder', 'Harvest elder Tomas', {
    before: react(
      { lines: [['Win Marta’s crest, and I’ll give you', 'something from the harvest store.']] },
      {
        flag: CREST_STEPVALE,
        lines: [['Marta’s crest! I keep my word.', 'Keen Orbs. They hold far better than plain ones.']],
      },
    ),
    item: 'keen-orb',
    qty: 3,
    after: [['Save the Keen Orbs for the rare ones.']],
    when: CREST_STEPVALE,
  }),

  // Mistcloister: status cures from the monastery.
  T.gift('mistcloister', 'incense-keeper', 'Sister Moira', {
    before: [['The cellars and caves are hard on Kindrels.', 'Take these drops with you.']],
    item: 'clearwater-drops',
    qty: 2,
    after: [['Clearwater Drops clear burns, poison, sleep', 'and the rest. Keep some close.']],
  }),

  // Ropehang: a spark before the gorge.
  T.gift('ropehang', 'charm-seller', 'Charm seller Vida', {
    before: [['The gorge burns out the best of teams.', 'Here. A spark, for when one faints.']],
    item: 'rekindle-spark',
    qty: 1,
    after: [['A Rekindle Spark wakes a fainted Kindrel', 'with half its health.']],
  }),

  // Saltstair: orbs for the water.
  T.gift('saltstair', 'net-mender', 'Net mender Agna', {
    before: [
      ['Water Kindrels swim off the quay. You need a skiff to reach them.'],
      ['Shore Orbs work best by the water. Take some.'],
    ],
    item: 'shore-orb',
    qty: 3,
    after: [['The boat-hand at the quay counter lends skiffs.', 'Shore Orbs shine near water.']],
  }),

  // Mirrormere: orbs for the cold.
  T.gift('mirrormere', 'ice-fisher', 'Ice fisher Aud', {
    before: [
      ['I fish through a hole in the ice. Ice Kindrels watch me.', 'Here, these work best in the cold.'],
    ],
    item: 'frost-orb',
    qty: 3,
    after: [['Frost Orbs hold cold-land Kindrels best.', 'Try one on the glacier lake.']],
  }),
];
