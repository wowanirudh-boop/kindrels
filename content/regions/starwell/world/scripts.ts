/**
 * Starwell scripts. Two parts:
 *  - `STARWELL_TRIGGERS`: functional lines only, the hand-over of the travel items;
 *  - `STARWELL_STORY_HOOKS`: named, EMPTY hooks for the story track (T12b): town arrival, the
 *    faction locations, the clue site and the championship venue. They run no commands. The
 *    story track fills `script` (and may add `when` and `once`); it must not rename the ids.
 *
 * Content may import only contracts, so the shapes mirror the script engine's `TriggerDef`
 * (`interact` and `enterArea` triggers); the game passes them to the engine as they are.
 */
import type { EventCmd } from '../../../../src/contracts/story';
import { storeId } from '../../../_lib/services';
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';
import { STORE_REGULAR } from './store-regular';

export const STARWELL_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'oasis-rest-trader',
    on: 'interact',
    areaId: 'oasis-rest',
    target: 'trader',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Trader',
        lines: ['Take a pair of treads from the crate.', 'Deep sand on the dunes won’t slow you down.'],
      },
    ],
  },
  {
    id: 'canyonmouth-guide',
    on: 'interact',
    areaId: 'canyonmouth',
    target: 'canyon-guide',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Guide',
        lines: [
          'Take a grapple line from the crate.',
          'It gets you up the red wall in the slot canyon, east.',
        ],
      },
    ],
  },
  {
    id: 'grassreach-lamplighter',
    on: 'interact',
    areaId: 'grassreach',
    target: 'lamplighter',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Lamplighter',
        lines: [
          'Take a glow lantern from the crate.',
          'The sun tombs and the crater tubes are dark without one.',
        ],
      },
    ],
  },
];

/** A story hook: an empty script on a named place. */
export type StoryHook =
  | {
      id: string;
      on: 'enterArea';
      areaId: string;
      region: 'starwell';
      /** What the hook is for, in the story track's words. */
      purpose: string;
      script: readonly EventCmd[];
    }
  | {
      id: string;
      on: 'interact';
      areaId: string;
      /** The object id the player faces. */
      target: string;
      region: 'starwell';
      purpose: string;
      script: readonly EventCmd[];
    };

const arrival = (areaId: string, purpose: string): StoryHook => ({
  id: `starwell-arrive-${areaId}`,
  on: 'enterArea',
  areaId,
  region: 'starwell',
  purpose,
  script: [],
});

const at = (id: string, areaId: string, target: string, purpose: string): StoryHook => ({
  id,
  on: 'interact',
  areaId,
  target,
  region: 'starwell',
  purpose,
  script: [],
});

export const STARWELL_STORY_HOOKS: readonly StoryHook[] = [
  // Town arrival.
  arrival('wayspring', 'town arrival: the gate village (the region intro is `STARWELL_INTRO`)'),
  arrival('oasis-rest', 'town arrival: the first town on the road; the oasis keeper'),
  arrival('canyonmouth', 'town arrival'),
  arrival('grassreach', 'town arrival'),
  arrival('fogwharf', 'town arrival'),
  arrival('starwell', 'town arrival: the observatory city'),
  // Faction locations (story bible: "Stone Rush", no villain).
  at(
    'starwell-hook-caravan-camp',
    'salt-lake-shore',
    'caravan-lead',
    'faction place: the caravan camp that has to move',
  ),
  at(
    'starwell-hook-prospector-camp',
    'ember-fields',
    'prospector-boss',
    'faction place: the prospectors at the meteor crater',
  ),
  at('starwell-hook-observatory', 'starwell', 'astronomer', 'faction place: the observatory astronomers'),
  at(
    'starwell-hook-tomb-guardian',
    'sun-tombs',
    'guardian-dais',
    'story boss place: the tomb guardian wakes here',
  ),
  // Clue site.
  at('starwell-hook-clue-site', 'starfall-vault', 'star-chart-case', 'clue site: the star chart'),
  // Championship venue.
  arrival('observatory-arena', 'championship venue: the arena is entered'),
  at(
    'starwell-hook-arena-marshal',
    'observatory-arena',
    'arena-marshal',
    'championship venue: the marshal who opens the bracket',
  ),
];

const T = townsfolkFor('starwell');
/** Story flags the towns react to (`SW` in `../story/spine.ts`). */
const STORY_DONE = 'starwell-story-done';
const CLUE_FOUND = 'starwell-clue';

// ---- The region intro (track ENTRY-starwell) ----------------------------------------------

/** Set once the gate warden has met the player; the intro never plays again. */
export const STARWELL_INTRO_FLAG = 'starwell-intro-seen';

/** The gate warden's object id in Wayspring. */
export const GATE_WARDEN = 'gate-warden';

/** An `enterArea` trigger, the shape the script engine's `TriggerDef` takes. */
export interface EnterAreaTrigger {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: 'starwell';
  when: string;
  once: true;
  script: readonly EventCmd[];
}

const warden = (...lines: string[]): EventCmd => ({ cmd: 'say', speaker: 'Gate warden', lines });

/**
 * The first visit to the Starwell Desert: a fade with the region's name and one line of flavour,
 * then the gate warden walks over from the gate post and says, in six short boxes, what the
 * desert is like, the trouble now, where to rest, where the first hall is and what to bring, and
 * the first goal. Runs once (`once` and `STARWELL_INTRO_FLAG`).
 */
export const STARWELL_INTRO: readonly EnterAreaTrigger[] = [
  {
    id: 'starwell-intro',
    on: 'enterArea',
    areaId: 'wayspring',
    region: 'starwell',
    when: `!${STARWELL_INTRO_FLAG}`,
    once: true,
    script: [
      { cmd: 'fade', to: 'out', ms: 300 },
      // The title card: the region's name as the box's heading, one line of flavour under it.
      {
        cmd: 'say',
        speaker: 'The Starwell Desert',
        lines: ['Dunes by day. The clearest stars in the world by night.'],
      },
      { cmd: 'fade', to: 'in', ms: 500 },
      { cmd: 'moveActor', actor: GATE_WARDEN, path: ['left', 'down'] },
      { cmd: 'face', actor: GATE_WARDEN, dir: 'down' },
      { cmd: 'face', actor: 'player', dir: 'up' },
      warden('Welcome to the Starwell Desert! I keep the gate.', 'Hot days, cold nights, and good people.'),
      warden(
        'There is trouble, though. The wells are drying up.',
        'Folk blame the blasting at the crater mine.',
      ),
      warden(
        'Tired Kindrels? The mending house is the red roof,',
        'right here, north of the road. Every town has one.',
      ),
      warden(
        'The first hall is in Canyonmouth, east past the Glass Dunes.',
        'It trains Rock types. Grass and Water moves hit them hard.',
      ),
      warden('Grass types live in the dune scrub,', 'just east of Oasis Rest. Catch one on the way.'),
      warden('Start in Oasis Rest, just east of here.', 'The oasis keeper is expecting you.'),
      { cmd: 'moveActor', actor: GATE_WARDEN, path: ['up', 'right'] },
      { cmd: 'face', actor: GATE_WARDEN, dir: 'down' },
      { cmd: 'say', lines: ['Goal: head east to Oasis Rest and meet the oasis keeper.'] },
      { cmd: 'setFlag', flag: STARWELL_INTRO_FLAG },
    ],
  },
];

/**
 * Town services and townsfolk (tracks TOWNS, ENTRY-starwell and WD-starwell): in every town a
 * mending house (red roof: the healer at a counter, the respawn point) and a store (blue roof:
 * the clerk at a counter), each with two folk inside who give tips; at least six people in each town, and a traveller or two on every route. Lines are short and
 * useful (where to rest, where to catch, where the halls are) and follow "Stone Rush" (bible
 * §4.4). Lines that change switch on the region's own flags.
 */
export const STARWELL_TOWNSFOLK: readonly TownTrigger[] = [
  // Wayspring, the gate village.
  ...T.mendingHouse('wayspring', {
    greeting: ['Come in out of the sun. Let me see your Kindrels.'],
    farewell: ['All rested. Come back any time. It costs nothing.'],
    folk: [
      {
        speaker: 'Caravan driver',
        lines: [
          ['Every town out here has a red roof like this one.', 'Rest is free. Rest before every hall.'],
        ],
      },
      {
        speaker: 'Resident',
        lines: [
          ['The dunes past Oasis Rest drain a team fast.', 'Turn back to rest before your Kindrels tire.'],
        ],
      },
    ],
  }),
  ...T.store('wayspring', {
    lines: [['Orbs to catch with, salves for the road.', 'Buy a few orbs before the dunes.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Five orbs and two salves will see you to Canyonmouth.', 'Catch a Grass type on the way.']],
      },
    ],
  }),
  T.folk(storeId('wayspring'), STORE_REGULAR, 'Regular', [
    ['Wear a wild Kindrel down before you throw an orb.', 'Full-strength ones break free.'],
  ]),
  T.folk('wayspring', GATE_WARDEN, 'Gate warden', [
    ['Mending house: the red roof, just north of the road.', 'Rest there free, as often as you like.'],
    ['First hall: Canyonmouth, east. It trains Rock types.', 'Bring Grass or Water.'],
    ['Oasis Rest is just east. The oasis keeper is waiting.'],
  ]),
  T.folk('wayspring', 'spring-tender', 'Spring tender', {
    flag: STORY_DONE,
    before: [
      ['I clean this spring every morning.', 'It runs lower every week. It never did before.'],
      ['The caravan folk by the salt lake say the same.', 'Ask them, if you pass that way.'],
    ],
    after: [['The spring is rising again. Slowly.', 'I knew it would, once the blasting stopped.']],
  }),
  T.folk('wayspring', 'water-carrier', 'Water carrier', {
    flag: STORY_DONE,
    before: [
      ['I carry water to Oasis Rest. Their well is low.', 'They say the crater mine shakes the ground.'],
    ],
    after: [['Oasis Rest has its own water again.', 'I carry tea now. Much lighter.']],
  }),
  T.folk('wayspring', 'gate-scout', 'Scout', [
    ['Want to catch Kindrels? Go east past Oasis Rest.', 'The low scrub on the Glass Dunes is full of them.'],
    ['North of Oasis Rest, the Steppe Road has Fighting types.', 'They are good against Rock.'],
  ]),
  T.folk('wayspring', 'young-challenger', 'Young challenger', [
    ['I lost at Canyonmouth Hall. Twice!', 'Their Rock types shrug off everything I have.'],
    ['Next time I’m bringing a Grass type. Or two.'],
  ]),
  T.folk('wayspring', 'fruit-seller', 'Fruit seller', [
    ['Dates from the spring palms. Sweetest in the desert.', 'Not for sale today. I ate them.'],
  ]),
  T.folk('wayspring', 'rug-weaver', 'Rug weaver', [
    ['Every rug here has stars woven in.', 'We copy them from the sky over Starwell, far to the north.'],
  ]),
  T.folk('wayspring', 'old-drover', 'Old drover', [
    ['Walk at dawn or dusk. Noon sand burns paws.', 'Your Kindrels will thank you.'],
  ]),
  T.folk('wayspring', 'spring-kid', 'Kid', [
    ['The gate warden knows everyone who comes through.', 'She said you’re the first today!'],
  ]),
  // Oasis Rest.
  ...T.mendingHouse('oasis-rest', {
    greeting: ['Sit in the shade a moment. Water for you, rest for them.'],
    farewell: ['Rested and ready. The dunes are east.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [
          [
            'Nightwatch Hall is next door, and it battles in the dark.',
            'Most trainers beat Canyonmouth first.',
          ],
        ],
      },
      {
        speaker: 'Resident',
        lines: [
          ['Take treads from the trader’s crate before the dunes.', 'Deep sand is slow going without them.'],
        ],
      },
    ],
  }),
  ...T.store('oasis-rest', {
    lines: {
      flag: STORY_DONE,
      before: [['Orbs, salves and charms.', 'Prices are up: the diggers buy everything twice.']],
      after: [['Orbs, salves and charms.', 'Prices are down again, now the charter is signed.']],
    },
    folk: [
      {
        speaker: 'Shopper',
        lines: [['The Glass Dunes are long. Carry salves', 'so you can heal between battles.']],
      },
    ],
  }),
  T.folk(storeId('oasis-rest'), STORE_REGULAR, 'Regular', [
    ['North of here, the Steppe Road has Fighting types.', 'They hit Rock hard. Good for Canyonmouth.'],
  ]),
  T.folk('oasis-rest', 'oasis-keeper', 'Oasis keeper', {
    flag: STORY_DONE,
    before: [
      [
        'My well dropped again overnight.',
        'Duneward’s caravan knows more. They camp by the salt lake, south.',
      ],
    ],
    after: [
      ['The well is rising. Slow and honest.', 'The young ones by the pool sleep through the night again.'],
    ],
  }),
  T.folk('oasis-rest', 'oasis-nomad', 'Duneward rider', {
    flag: STORY_DONE,
    before: [['My people packed Duneward onto wagons.', 'They camp by the salt lake now, south of here.']],
    after: [['Duneward can stay put now. The wells will fill.', 'First time in a year I’ve unpacked a cup.']],
  }),
  T.folk('oasis-rest', 'petition-courier', 'Courier', {
    flag: STORY_DONE,
    before: [
      [
        'I run petitions from the observatory to every town.',
        'The mine boss signs them all. He never reads them.',
      ],
    ],
    after: [['No more petitions. They wrote a charter instead.', 'I ran that too. Best run of my life.']],
  }),
  T.folk('oasis-rest', 'pool-child', 'Child', [
    ['Young Kindrels sleep by the pool in the heat.', 'Shh. Don’t wake them.'],
  ]),
  T.folk('oasis-rest', 'hall-watcher', 'Hall watcher', [
    ['Nightwatch Hall battles in the dark. It’s tough.', 'Most trainers win at Canyonmouth first.'],
  ]),
  T.folk('oasis-rest', 'dune-guide', 'Dune guide', [
    [
      'East is the Glass Dunes. Catch in the low scrub.',
      'Deep sand slows you down. The trader sells treads.',
    ],
    ['Canyonmouth and its hall are past the dunes.'],
  ]),
  // Canyonmouth.
  ...T.mendingHouse('canyonmouth', {
    greeting: ['Climbing scrapes or battle scrapes? Same salve. Sit still.'],
    farewell: ['Patched and rested. Good luck in the hall.'],
    folk: [
      {
        speaker: 'Climber',
        lines: [['The hall master uses heavy Rock types.', 'Lead with Grass or Water and rest here after.']],
      },
      {
        speaker: 'Resident',
        lines: [['The slot canyon has no red roof inside.', 'Come back up here to rest before you go deep.']],
      },
    ],
  }),
  ...T.store('canyonmouth', {
    lines: [['Orbs, salves and charms.', 'Grapple lines are the guide’s, by the crate.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Rock types hit hard but move slow.', 'A salve between rounds keeps you ahead.']],
      },
    ],
  }),
  T.folk(storeId('canyonmouth'), STORE_REGULAR, 'Regular', [
    [
      'The guide’s grapple line gets you up the red wall.',
      'Take one from his crate, by the counter outside.',
    ],
  ]),
  T.folk('canyonmouth', 'boulder-digger', 'Yard digger', {
    flag: STORY_DONE,
    before: [
      ['The crater blasts shake a rock off the red wall every day.', 'We roll them here and stack them.'],
    ],
    after: [
      ['The blasting has stopped. The wall keeps its rocks now.', 'I’ll miss the work. My back won’t.'],
    ],
  }),
  T.folk('canyonmouth', 'climber-kid', 'Young climber', [
    ['I’m climbing the slot canyon one day.', 'With a grapple line, the guide says.'],
  ]),
  T.folk('canyonmouth', 'hall-porter', 'Hall porter', [
    ['The hall master uses Rock types. Tough, slow, heavy.', 'Grass, Water and Fighting moves work best.'],
  ]),
  T.folk('canyonmouth', 'rock-carver', 'Rock carver', [
    ['I carve hall crests from canyon stone.', 'Win one here and I’ll know it’s my work.'],
  ]),
  T.folk('canyonmouth', 'canyon-cook', 'Cook', [
    ['Bean stew for the climbers. Same pot for ten years.', 'Nobody has asked what’s in it. Good.'],
  ]),
  T.folk('canyonmouth', 'weary-traveller', 'Traveller', [
    [
      'The slot canyon is east. The red wall blocks the way up.',
      'Take a grapple line from the guide’s crate first.',
    ],
  ]),
  // Grassreach.
  ...T.mendingHouse('grassreach', {
    greeting: ['Drovers, herders, challengers: everyone rests the same. Lie down.'],
    farewell: ['On your feet. The steppe wind will do the rest.'],
    folk: [
      {
        speaker: 'Drover',
        lines: [['Grassreach Hall rewards speed.', 'Bring Kindrels that move first, and rest here first.']],
      },
      {
        speaker: 'Resident',
        lines: [
          ['The sun tombs are dark all the way down.', 'Get a glow lantern from the lamplighter first.'],
        ],
      },
    ],
  }),
  ...T.store('grassreach', {
    lines: [['Orbs, salves and charms.', 'Open from sunrise to the sun-clock’s evening shadow.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['The flower meadow on the Steppe Road has Bug types.', 'Bring a few orbs if you want one.']],
      },
    ],
  }),
  T.folk(storeId('grassreach'), STORE_REGULAR, 'Regular', [
    ['The tombs are a long walk from any red roof.', 'Pack salves before you go down.'],
  ]),
  T.folk('grassreach', 'pillar-scholar', 'Scholar', {
    flag: STORY_DONE,
    before: [
      ['The pillar shadows run three minutes late.', 'The crater blasts shook the ground under them.'],
    ],
    after: [['The ground is still now. We are resetting the pillars.', 'A hair’s breadth a day.']],
  }),
  T.folk('grassreach', 'goat-herder', 'Herder', [
    ['My goats graze between the pillars.', 'They know when it’s noon better than I do.'],
  ]),
  T.folk('grassreach', 'grassreach-porter', 'Hall porter', [
    ['Grassreach Hall is about timing. Fast moves, sure moves.', 'Bring Kindrels that move first.'],
  ]),
  T.folk('grassreach', 'steppe-rider', 'Steppe rider', [
    ['On the Steppe Road, the tall grass has Fighting types.', 'The flower meadow has Grass and Bug types.'],
  ]),
  T.folk('grassreach', 'lantern-maker', 'Lantern maker', [
    ['The sun tombs are pitch dark inside.', 'The lamplighter gives out glow lanterns. Take one.'],
  ]),
  T.folk('grassreach', 'tea-seller', 'Tea seller', [
    ['Mint tea, cooled in the shade of the pillars.', 'The forest is east, if you want shade of your own.'],
  ]),
  // Fogwharf.
  ...T.mendingHouse('fogwharf', {
    greeting: ['Out of the fog and in by the stove. Your Kindrels first.'],
    farewell: ['Warm through. Mind the planks: the fog makes them slick.'],
    folk: [
      {
        speaker: 'Sailor',
        lines: [['The hall here battles two on two.', 'Rest so your whole team is fresh, not just one.']],
      },
      {
        speaker: 'Resident',
        lines: [['Water types live in the shallows along the coast.', 'You need a skiff to reach them.']],
      },
    ],
  }),
  ...T.store('fogwharf', {
    lines: [['Orbs, salves and charms, dried and wrapped.', 'The fog gets into everything else.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['In a two-on-two battle, both your Kindrels get hurt.', 'Carry extra salves.']],
      },
    ],
  }),
  T.folk(storeId('fogwharf'), STORE_REGULAR, 'Regular', [
    ['I keep my orbs in oilcloth.', 'The salt air here rusts the clasps.'],
  ]),
  T.folk('fogwharf', 'harbourmaster', 'Harbourmaster', {
    flag: STORY_DONE,
    before: [['Ships carry fish and salt. Never star-stone.', 'That goes by airship, right over us.']],
    after: [['The airship went back empty this week.', 'Still no cargo of mine. I’ll take an empty sky.']],
  }),
  T.folk('fogwharf', 'fogwharf-angler', 'Angler', [
    ['Fog fishing is fair. You can’t see the fish, and they can’t see you.'],
    ['The hall here battles in pairs. Two Kindrels at once.'],
  ]),
  T.folk('fogwharf', 'wharf-kid', 'Wharf kid', [
    ['I ring the fog bell when the fog comes in.', 'Then again when it goes. Some days I ring all day.'],
  ]),
  T.folk('fogwharf', 'net-mender', 'Net mender', [
    ['Water types swim in the shallows along the coast.', 'You need a skiff to reach them.'],
  ]),
  T.folk('fogwharf', 'fog-poet', 'Poet', [
    ['I write one line a day about the fog.', 'Today’s line: “Grey.” It was a short day.'],
  ]),
  T.folk('fogwharf', 'salt-trader', 'Salt trader', [
    ['Salt from the lake, out by ship. Fish back in.', 'Simple trade. The fog keeps it honest.'],
  ]),
  // Starwell.
  ...T.mendingHouse('starwell', {
    greeting: ['Cold hands, warm rooms. Let me see your Kindrels.'],
    farewell: ['All rested. The range is colder after dark: keep moving.'],
    folk: [
      {
        speaker: 'Stargazer',
        lines: [
          ['Starwell Hall uses Astra and Light types.', 'Rest here first. It is the last red roof up here.'],
        ],
      },
      {
        speaker: 'Resident',
        lines: [['The range path is long and cold.', 'Turn back to this red roof if your team tires.']],
      },
    ],
  }),
  ...T.store('starwell', {
    lines: [['Orbs, salves and charms, carried up the range by hand.', 'Hence the prices.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Prices are high up here.', 'Stock up in Fogwharf or Grassreach if you can.']],
      },
    ],
  }),
  T.folk(storeId('starwell'), STORE_REGULAR, 'Regular', [
    ['The arena opens when the desert’s trouble is settled.', 'Bring plenty of salves for it.'],
  ]),
  T.folk('starwell', 'dome-apprentice', 'Observatory apprentice', {
    flag: STORY_DONE,
    before: [
      [
        'The Director is in the dome. She is always in the dome.',
        'She counts every blast on the seismograph.',
      ],
    ],
    after: [['The seismograph has been quiet for days.', 'The Director checks it anyway.']],
  }),
  T.folk('starwell', 'night-sky-scholar', 'Stargazer', {
    flag: CLUE_FOUND,
    before: [['The clearest sky in the desert.', 'I bring a blanket and a flask. The stars bring the rest.']],
    after: [
      ['The old charts show a star that fell, and pieces that stayed up.', 'I look for them every night.'],
    ],
  }),
  T.folk('starwell', 'chart-courier', 'Courier', [
    ['I run charts from the dome to the arena and back.', 'Uphill both ways.'],
  ]),
  T.folk('starwell', 'lens-polisher', 'Lens polisher', [
    ['One speck of dust and the telescope sees a new star.', 'So I polish. All day.'],
  ]),
  T.folk('starwell', 'snow-sweeper', 'Sweeper', [
    ['Snow up here, sand down there. I sweep both.', 'Starwell Hall uses Astra and Light types. Be ready.'],
  ]),
  T.folk('starwell', 'arena-fan', 'Arena fan', [
    ['The championship opens when the desert’s trouble is settled.', 'Then the arena fills every night.'],
  ]),
  // Travellers on the routes: tips, not battles.
  T.folk('glass-dunes', 'dune-hiker', 'Hiker', [
    ['Catch in the low scrub to the north-west.', 'The deep sand south is slow without treads.'],
  ]),
  T.folk('glass-dunes', 'pillar-surveyor', 'Surveyor', [
    [
      'The old door to the north-west leads into the sun tombs.',
      'The galleries inside are dark. Bring a lantern.',
    ],
    ['Canyonmouth is east, at the end of the road.'],
  ]),
  T.folk('steppe-road', 'steppe-walker', 'Walker', [
    ['Grassreach is east along this road.', 'It has a hall, and a mending house under a red roof.'],
    ['Fighting types hide in the tall grass, west.'],
  ]),
  T.folk('salt-lake-shore', 'salt-pilgrim', 'Pilgrim', [
    ['Duneward’s caravan camps here, by the houses.', 'The stair by the rocks goes down into the sun tombs.'],
  ]),
  T.folk('slot-canyon', 'canyon-hiker', 'Hiker', [
    ['The red wall needs a grapple line.', 'Up top, north goes to the range. East goes to the lava fields.'],
  ]),
  T.folk('gallery-forest', 'forest-walker', 'Walker', [
    [
      'The river splits the forest. You need a skiff to cross.',
      'The coast and Fogwharf are on the far side.',
    ],
  ]),
  T.folk('fog-coast', 'coast-walker', 'Walker', [
    ['Fogwharf is east along the shore.', 'Rest under its red roof before the hall.'],
  ]),
  T.folk('ember-fields', 'ember-pilgrim', 'Pilgrim', [
    ['The prospectors’ camp is east, past the cinders.', 'Ember Hall is the big building to the south.'],
  ]),
  T.folk('observatory-range', 'range-hiker', 'Hiker', [
    ['Starwell is at the top of the range, north.', 'The vault door is in the rocks to the west.'],
  ]),
];
