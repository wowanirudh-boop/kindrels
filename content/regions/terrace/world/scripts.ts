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
import { pickup, pickupTaken } from '../../../_lib/pickups';
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor, trainerBeaten } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';
import { ifCmd, localQuest, sayAll } from './quests';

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
    'barleygate-bakery',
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
    'stepvale-mill',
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
];

/**
 * Roadside healers (owner decision v0.73): on every long route stretch between mending houses, a
 * person who rests the team. They heal but never set the respawn (`T.healFolk`, not
 * `T.healer`); the game's heal hints find them on their own.
 */
export const TERRACE_ROADSIDE_HEALERS: readonly TownTrigger[] = [
  T.healFolk(
    'barley-terraces',
    'field-healer',
    'Field nurse Hanne',
    ['Long rows, hot sun. Let your team sit in the shade.'],
    ['There. Stepvale’s mending house is back west.'],
  ),
  T.healFolk(
    'dustwind-plateau',
    'camp-healer',
    'Herders’ medic Sanna',
    ['Sit by the fire. The plateau wind takes it out of them.'],
    ['Rested. The next mending house is back in Ropehang.'],
  ),
  T.healFolk(
    'icefall-pass',
    'ledge-healer',
    'Climbers’ nurse Aksel',
    ['Cold hands? Let me see your team, out of the wind.'],
    ['All warm again. Mirrormere is over the lake, north.'],
  ),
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
  T.folk(
    'broken-aqueduct',
    'stonemason',
    'Stonemason Grete',
    react(
      {
        lines: [
          ['This aqueduct carried water to Stepvale long ago.'],
          ['Metal and Rock Kindrels live in the shingle now.'],
        ],
      },
      {
        flag: EVACUATED,
        emote: '!',
        lines: [
          ['The flood came down this way and took a pier.', 'Stepvale folk walked up past me all night.'],
          ['I’m shoring it up. Stone remembers water.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [['The pier is up again. Better than before.', 'Tell Stepvale the road is safe.']],
      },
    ),
  ),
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

// TOWNLIFE-terrace: town stories, rooms and route events ----------------------------------------
// Track TOWNLIFE-terrace (planning/townlife-terrace/STATUS.md): every town has a local problem
// that leads to a quest, every room its people, every route a story beat.

const KEEPERS = KEEPERS_MET;
const CONTINUUM_MET = 'terrace-continuum-met';
const CLUE = 'terrace-clue';
const narrate = (box: readonly string[]): EventCmd => ({ cmd: 'say', lines: [...box] });

/**
 * Barleygate: something eats the barley every night (the warm winters keep the night Kindrels
 * awake). The granary keeper asks the player to catch the nibbler in the granary's back bins.
 */
export const GRANARY_QUEST = localQuest({
  id: 'granary-nibbler',
  title: 'The granary nibbler',
  giver: { area: 'barleygate-granary', npc: 'granary-keeper', speaker: 'Granary keeper Wim' },
  ask: [
    ['Something gets into the barley every night.', 'Bins chewed, sacks open, crumbs everywhere.'],
    ['Winters are too warm. Nothing sleeps any more.', 'It hides in the back bins. Catch it for me?'],
  ],
  reminder: [['The nibbler hides in the back bins, far right.', 'Bring an orb, and be quick.']],
  findLabel: 'Catch the nibbler in the Barleygate granary’s back bins.',
  find: {
    area: 'barleygate-granary',
    target: 'back-bins',
    script: (f) => [
      narrate(['Something small stirs in the stubble.', 'Two bright eyes, and a mouth full of barley.']),
      {
        cmd: 'wildBattle',
        form: 'dimnook',
        relLevel: [60, 100],
        caught: [{ cmd: 'setFlag', flag: f.found }, narrate(['The nibbler is caught. The barley is safe.'])],
        win: [narrate(['It bolts into the barley. It will be back tonight.'])],
        fled: [narrate(['It slips away between the stalks.'])],
      },
    ],
    otherwise: [narrate(['The back bins. Chewed lids, and crumbs.'])],
  },
  returnLabel: 'Tell Wim in the granary that the nibbler is caught.',
  thanks: [
    ['Caught? That little thing did all this?'],
    ['Keep it. It eats like a goat, but it is loyal.', 'And take these, for open fields.'],
  ],
  reward: { item: 'meadow-orb', qty: 3 },
  after: [['Not a crumb out of place since. Thank you.']],
});

/**
 * Stepvale: a boaster on the terraces sells "hall tips" and claims he beat the hall master.
 * Hall fan Corra wants him beaten (a trainer added for this, `../trainers/routes.ts`).
 */
export const BOASTER_QUEST = localQuest({
  id: 'fake-crests',
  title: 'Fake crests',
  giver: { area: 'stepvale', npc: 'hall-watcher', speaker: 'Hall fan Corra' },
  ask: [
    ['A man on the terraces sells hall tips. Two marks each.', 'He says he beat Marta. He did not.'],
    ['Children buy his tips and lose in the hall.', 'Beat him, east of town, up by the road. Please.'],
  ],
  reminder: [['Bastian, the boaster. East on Barley Terraces,', 'north of the road. Shut him up for me.']],
  findLabel: 'Beat Bastian the boaster on Barley Terraces.',
  foundFlag: trainerBeaten('te-barley-bastian'),
  returnLabel: 'Tell Corra in Stepvale that Bastian is beaten.',
  thanks: [
    ['He admitted it? In front of people? Wonderful.'],
    ['Marta gave me these for cheering. You earned them.'],
  ],
  reward: { item: 'stamina-draught', qty: 2 },
  after: [['After the hall, go north to Mistcloister.', 'The keepers there know the mountain best.']],
});

/** Mistcloister: the herbalist's pouch of drops, left in Cloudwood by the cellar hatch. */
const HERB_CACHE = 'quest-herb-cache';
export const HERB_CACHE_PICKUP = pickup(37, 9, 'clearwater-drops', {
  id: HERB_CACHE,
  hidden: true,
  when: 'terrace-quest-herb-cache-started',
});
export const HERB_QUEST = localQuest({
  id: 'herb-cache',
  title: 'The herbalist’s pouch',
  giver: { area: 'mistcloister', npc: 'herbalist', speaker: 'Herbalist Juno' },
  ask: [
    ['The warm air keeps the pilgrims up all night.', 'I brew them a sleeping draught, when I have drops.'],
    ['I left a pouch of drops in Cloudwood, under the fern', 'by the cellar hatch. Would you fetch it?'],
  ],
  reminder: [['My pouch is in Cloudwood, by the cellar hatch.', 'Under the old fern. Look closely.']],
  findLabel: 'Fetch Juno’s pouch from Cloudwood, by the cellar hatch.',
  foundFlag: pickupTaken('cloudwood', HERB_CACHE),
  returnLabel: 'Take the drops back to Juno in Mistcloister.',
  takeBack: { item: 'clearwater-drops' },
  thanks: [
    ['My drops! The pilgrims will sleep tonight.'],
    ['Take this earring. Its bell keeps a Kindrel awake.', 'An odd gift from a sleep brewer, I know.'],
  ],
  reward: { item: 'bell-earring' },
  after: [['Cloud ferns south of here hide wild Kindrels.', 'Some only come out at night. Look twice.']],
});

/**
 * Ropehang: the basket weaver's apprentice went down the Cinder Gorge for fire-hardened reed,
 * and a wild Kindrel sits on her path back.
 */
export const APPRENTICE_QUEST = localQuest({
  id: 'gorge-apprentice',
  title: 'Down the gorge',
  giver: { area: 'ropehang', npc: 'basket-weaver', speaker: 'Basket weaver Rook' },
  ask: [
    ['My apprentice Linnea went down the Cinder Gorge', 'for fire-hardened reed. That was this morning.'],
    ['The baskets need that reed. Will you find her?', 'Over the bridge, then south along the gorge.'],
  ],
  reminder: [['Linnea went down the Cinder Gorge, by the hot vents.', 'Red scarf. Hard to miss.']],
  findLabel: 'Find Rook’s apprentice Linnea in the Cinder Gorge.',
  find: {
    area: 'cinder-gorge',
    target: 'reed-apprentice',
    script: (f) => [
      ...sayAll('Apprentice Linnea', [
        ['Rook sent you? Oh, thank goodness.', 'A wild one sits on my path back, by the vents.'],
        ['It snaps every time I pass. Could you move it on?'],
      ]),
      {
        cmd: 'wildBattle',
        form: 'roastork',
        relLevel: [340, 420],
        win: [
          { cmd: 'setFlag', flag: f.found },
          ...sayAll('Apprentice Linnea', [['It’s gone! I have my reed. Tell Rook I’m on my way.']]),
        ],
        caught: [
          { cmd: 'setFlag', flag: f.found },
          ...sayAll('Apprentice Linnea', [['You caught it! Now I can go home. Tell Rook, please.']]),
        ],
        fled: sayAll('Apprentice Linnea', [['It is still there. Could you try again?']]),
      },
    ],
    otherwise: [
      ifCmd(
        'terrace-quest-gorge-apprentice-found',
        sayAll('Apprentice Linnea', [['One more bundle of reed, and I’m off home.']]),
        sayAll('Apprentice Linnea', [
          ['Fire-hardened reed grows only by the hot vents.', 'A basket of it lasts a hundred crossings.'],
        ]),
      ),
    ],
  },
  returnLabel: 'Tell Rook in Ropehang that Linnea is safe.',
  thanks: [
    ['She’s safe, and she has the reed? Good.'],
    ['Here. Damp moss, from the spring. No burns for you.'],
  ],
  reward: { item: 'damp-moss' },
  after: [['I weave the bridge baskets. They carry goats,', 'grain and grannies. And reed, now.']],
});

/**
 * Ropehang, a story step: the old bridge warden distrusts the ice dam. Once the player has met
 * the doctor's people, he asks them to read his marker stake on the icefall pass, which shows
 * the ice moving: the warning before the dam cracks.
 */
export const DAM_QUEST = localQuest({
  id: 'dam-marker',
  title: 'The warden’s marker',
  giver: { area: 'ropehang-warden-house', npc: 'retired-warden', speaker: 'Retired warden Holt' },
  opensWhen: CONTINUUM_MET,
  notYet: [['The ice dam above Mirrormere is old.', 'I don’t trust it. Forty years I’ve watched it.']],
  ask: [
    ['You’ve been in the caves. Warm air, they say.', 'Then the dam above the lake is warming too.'],
    ['My marker stake is up on the icefall pass.', 'Read it for me? My knees won’t take the climb.'],
  ],
  reminder: [['The marker is on the icefall pass, near the top,', 'by the lake road. Red paint on a stake.']],
  findLabel: 'Read Holt’s marker stake on the icefall pass.',
  find: {
    area: 'icefall-pass',
    target: 'dam-marker',
    script: (f) => [
      narrate(['A stake in the ice, ringed with red paint.', 'The ice has crept a hand past the last ring.']),
      { cmd: 'setFlag', flag: f.found },
    ],
    otherwise: [narrate(['A stake in the ice, ringed with red paint.'])],
  },
  returnLabel: 'Tell Holt in Ropehang what the marker says.',
  thanks: [
    ['A hand past the ring? Then the ice is moving fast.'],
    ['I’ll send word to the bridge warden tonight.', 'Take these drops. You climbed for an old man.'],
  ],
  reward: { item: 'clearwater-drops', qty: 3 },
  after: [['I said it. I said that dam was old.', 'I take no joy in being right.']],
});

/**
 * Saltstair: the doctor's people hired skiffs to ferry crates across the glacier lake and
 * never brought them back. Captain Rask asks the player to deal with the oarsman.
 */
export const SKIFF_QUEST = localQuest({
  id: 'skiffs-astray',
  title: 'Skiffs gone astray',
  giver: { area: 'saltstair-harbour-office', npc: 'ferry-captain', speaker: 'Captain Rask' },
  ask: [
    ['Three of my skiffs went north with a hired oarsman.', 'The doctor’s people paid for a week.'],
    ['It has been a month. He works the glacier lake,', 'by the cave stair. Make him bring them back.'],
  ],
  reminder: [['The oarsman works the glacier lake, by the cave stair.', 'You’ll need a skiff of your own.']],
  findLabel: 'Beat the oarsman Orrin on the glacier lake.',
  foundFlag: trainerBeaten('te-glacier-orrin'),
  returnLabel: 'Tell Captain Rask in Saltstair the skiffs are coming.',
  thanks: [['He’s rowing them back? Ha! Slowly, I bet.'], ['Take these salves. A captain pays debts.']],
  reward: { item: 'deep-salve', qty: 2 },
  after: [
    ['No ferry to Mirrormere this season. The glacier lake is wild.'],
    ['You’ll have to go the long way, over the icefall pass.'],
  ],
});

/**
 * Mirrormere, a story step: the doctor's porters drink at the tea house every night and never
 * say what they haul. Once the player knows of the doctor's work, the tea brewer asks them to
 * find out from Ivar, a porter in the ice caves; he admits the crates hold the lenses that warm
 * the caves, and Mirrormere starts watching its lake.
 */
export const PORTER_QUEST = localQuest({
  id: 'crate-secret',
  title: 'What the crates hold',
  giver: { area: 'mirrormere-tea-house', npc: 'tea-brewer', speaker: 'Tea brewer Solveig' },
  opensWhen: KEEPERS,
  notYet: [['Butter tea. It tastes odd, and it keeps you warm.']],
  ask: [
    ['The doctor’s porters drink here every night.', 'They never say what they carry to the caves.'],
    [
      'One of them, Ivar, looks worse every week.',
      'Find him in the ice caves. Ask him what’s in the crates.',
    ],
  ],
  reminder: [['Ivar hauls crates in the ice caves, off the glacier lake.', 'Tall, grumpy, always cold.']],
  findLabel: 'Ask the porter Ivar in the ice caves what the crates hold.',
  find: {
    area: 'ice-caves',
    target: 'cave-porter',
    script: (f) => [
      ...sayAll('Porter Ivar', [
        ['Solveig sent you? She notices everything.'],
        [
          'Glass. Lenses, packed in straw. The doctor’s rig',
          'points them at the deep ice, and the ice weeps.',
        ],
        ['I carry the glass that melts the caves.', 'Tell her. Somebody should know.'],
      ]),
      { cmd: 'setFlag', flag: f.found },
    ],
    otherwise: [
      ifCmd(
        STORY_DONE,
        sayAll('Porter Ivar', [
          ['The rig is off. No more glass to carry.', 'I’ll take tea at Solveig’s tonight.'],
        ]),
        sayAll('Porter Ivar', [['Crates, crates, crates. Mind the cables.']]),
      ),
    ],
  },
  returnLabel: 'Tell Solveig in the Mirrormere tea house what Ivar said.',
  thanks: [
    ['Lenses that melt ice. Above our lake.', 'I’ll tell the glacier guides. We’ll watch the water.'],
    ['Take this. A remedy for the cold, and for the rest.'],
  ],
  reward: { item: 'remedy-tonic' },
  after: [['The guides measure the lake every morning now.', 'Butter tea for anyone who brings a reading.']],
});

const TOWN_QUESTS = [
  GRANARY_QUEST,
  BOASTER_QUEST,
  HERB_QUEST,
  APPRENTICE_QUEST,
  DAM_QUEST,
  SKIFF_QUEST,
  PORTER_QUEST,
];

/** The region's side quests (the region loader reads `*_QUESTS`). */
export const TERRACE_QUESTS = [FLAG_TENDER_QUEST.quest, ...TOWN_QUESTS.map((q) => q.quest)];
/** The quest givers and the quests' finds (people and objects). */
export const TERRACE_QUEST_FOLK: readonly TownTrigger[] = [
  ...FLAG_TENDER_QUEST.triggers,
  ...TOWN_QUESTS.flatMap((q) => q.triggers),
];

/** People in the towns' other rooms (homes, workshops, landmarks: `./rooms.ts`). */
export const TERRACE_ROOM_FOLK: readonly TownTrigger[] = [
  T.folk(
    'stepvale-elder-house',
    'elder-hilde',
    'Hilde',
    react(
      {
        lines: [
          [
            'Marta is our granddaughter. She farms the top terrace,',
            'and runs the hall when the barley lets her.',
          ],
        ],
      },
      {
        flag: CREST_STEPVALE,
        emote: '!',
        lines: [['You beat Marta? She came home and ate three loaves.', 'Then she went back to train.']],
      },
      { flag: EVACUATED, lines: [['We carried the crests up first. Then the bread.', 'Priorities.']] },
    ),
  ),
  T.folk(
    'mistcloister-scriptorium',
    'archivist',
    'Brother Anselm',
    react(
      { lines: [['I keep the Elder’s chronicle. One page a day,', 'for four hundred winters.']] },
      {
        flag: KEEPERS,
        lines: [
          ['The doctor reads our chronicle every evening.', 'He takes notes on the Elder’s breathing.'],
        ],
      },
      {
        flag: CLUE,
        emote: '…',
        lines: [['The Patience Stone. We wrote of it every day,', 'and never once asked what it was.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['Today’s page: the Elder sleeps. Nothing else.', 'I have never been so glad to write nothing.'],
        ],
      },
    ),
  ),
  T.folk('mistcloister-scriptorium', 'copyist', 'Copyist Brin', [
    ['I copy the chronicle for the other houses.', 'My hand cramps around winter three hundred.'],
  ]),
  T.folk(
    'ropehang-rope-works',
    'rope-spinner',
    'Spinner Nell',
    react(
      { lines: [['I twist the strands; Dunn checks them.', 'He checks mine three times. I let him.']] },
      {
        flag: EVACUATED,
        lines: [['We spun all night after the flood.', 'New guide ropes for every basket.']],
      },
    ),
  ),
  T.folk(
    'saltstair-salt-house',
    'salt-boiler',
    'Boiler Hedda',
    react(
      { lines: [['Lake water in, salt cakes out.', 'The lake is fresher this year. The salt comes thin.']] },
      { flag: STORY_DONE, emote: '♪', lines: [['The lake is going down. The salt comes thick again.']] },
    ),
  ),
  T.folk(
    'mirrormere-tea-house',
    'tea-guest',
    'Tea drinker Oskar',
    react(
      {
        lines: [['Every challenger drinks here before the court.', 'They all order the smoke tea. Nerves.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          [
            'The court is open! I have the seat by the stove.',
            'Best view of the snow, worst of the bracket.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'mirrormere-fishing-hut',
    'net-knitter',
    'Knitter Grim',
    react(
      { lines: [['I mend Aud’s nets. Ice holes freeze in an hour.', 'Most years.']] },
      {
        flag: CONTINUUM_MET,
        lines: [['The holes stay open all day now. Warm water.', 'The fish don’t mind. I do.']],
      },
      { flag: STORY_DONE, emote: '♪', lines: [['The holes freeze in an hour again. Good.']] },
    ),
  ),
];

/** New townsfolk outdoors (track TOWNLIFE-terrace): Saltstair's dockhand, Mirrormere's brazier keeper. */
export const TERRACE_TOWNLIFE_FOLK: readonly TownTrigger[] = [
  T.folk(
    'saltstair',
    'dockhand',
    'Dockhand Ivo',
    react(
      { lines: [['Three skiffs gone this month.', 'The captain blames the wind. I blame people.']] },
      {
        flag: 'terrace-quest-skiffs-astray-done',
        emote: '!',
        lines: [['The skiffs are back! The oarsman rowed them in.']],
      },
    ),
  ),
  T.folk(
    'mirrormere',
    'brazier-keeper',
    'Brazier keeper Tove',
    react(
      {
        lines: [
          ['I keep the court braziers lit. Twelve of them.', 'They burn day and night through the bracket.'],
        ],
      },
      { flag: STORY_DONE, emote: '♪', lines: [['The court is open. I lit every brazier twice.']] },
    ),
  ),
];

/**
 * Route events (track TOWNLIFE-terrace): a story beat on the routes that had none. The visiting
 * scholars on the ridge (the doctor's lens makers), the Continuum's supply carter on the
 * plateau, and the stonemason, who reacts to the flood.
 */
export const TERRACE_ROUTE_EVENTS: readonly TownTrigger[] = [
  T.folk(
    'prayer-flag-ridge',
    'lens-scholar',
    'Visiting scholar',
    react(
      {
        lines: [['Wind, flag angle, light. All very interesting.', 'Scholars are curious. Good day to you.']],
      },
      {
        flag: KEEPERS,
        lines: [['You met the keepers? Then you saw our lenses.', 'A very old idea, newly cut. Excuse me.']],
      },
      { flag: CLUE, emote: '…', lines: [['Leaving already? So are we.', 'The light here is used up.']] },
      {
        flag: STORY_DONE,
        lines: [['The doctor may keep the lenses.', 'We have others. Good day.']],
      },
    ),
  ),
  T.folk(
    'dustwind-plateau',
    'crate-carter',
    'Carter Bodil',
    react(
      { lines: [['Crates for the doctor in the ice caves.', 'Glass and copper. My pack Kindrels hate it.']] },
      {
        flag: EVACUATED,
        emote: '!',
        lines: [['The doctor sent word: no more crates.', 'Not after the flood.']],
      },
      {
        flag: STORY_DONE,
        lines: [['No more crates for the caves. Now I haul soup', 'to the cloister. Much lighter.']],
      },
    ),
  ),
];
