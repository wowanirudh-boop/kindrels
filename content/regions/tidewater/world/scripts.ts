/**
 * Tidewater scripts: functional lines only (the story is gated on owner decision M3, and
 * trainers are track T24's), plus the named, empty story hooks the story track fills (track
 * S4 and later). Hooks carry no dialogue; their scripts are empty lists.
 */
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';
import { TIDEWATER_TRIAL_TRIGGERS } from './hall-trials';
import { PANS_QUEST, TOWNLIFE_QUESTS, WHEEL_QUEST, WRACK_QUEST } from './quests';

export const TIDEWATER_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'stiltmoor-boatwright',
    on: 'interact',
    areaId: 'stiltmoor',
    target: 'boatwright',
    region: 'tidewater',
    script: [
      {
        cmd: 'say',
        speaker: 'Boatwright',
        lines: [
          'Take a skiff from the rack beside me. Paddle slow.',
          'The hall is on the island south-west, past my sheds. The channels are yours.',
        ],
      },
    ],
  },
  {
    id: 'upriver-mill-millwright',
    on: 'interact',
    areaId: 'upriver-mill',
    target: 'millwright',
    region: 'tidewater',
    script: [
      {
        cmd: 'say',
        speaker: 'Millwright',
        lines: [
          'Take a hooked line from the counter.',
          'With it, the cliffs in Headwater Pass, north, are a short climb.',
        ],
      },
    ],
  },
  {
    id: 'saltreach-salt-trader',
    on: 'interact',
    areaId: 'saltreach',
    target: 'salt-trader',
    region: 'tidewater',
    script: [
      {
        cmd: 'say',
        speaker: 'Salt trader',
        lines: [
          'Take a pair of wide soles from the counter.',
          'The Leeward Dunes, east, won’t slow you down then.',
        ],
      },
    ],
  },
  // Hall trials (track LEADERS-tidewater).
  ...TIDEWATER_TRIAL_TRIGGERS,
];

/** A tile rectangle [x, y, w, h]. */
type HookRect = readonly [number, number, number, number];

/** What a hook is for, so the story track can find the one it needs. */
export type StoryHookKind = 'arrival' | 'faction' | 'clue' | 'landmark' | 'venue';

/** A named story hook: fires on entering an area or a tile rectangle; its script is empty. */
export type StoryHook = {
  id: string;
  kind: StoryHookKind;
  region: 'tidewater';
  areaId: string;
  /** Where in the area: the whole area, or a tile rectangle. */
  where: 'area' | HookRect;
  script: readonly never[];
};

const hook = (
  id: string,
  kind: StoryHookKind,
  areaId: string,
  where: 'area' | HookRect = 'area',
): StoryHook => ({
  id,
  kind,
  region: 'tidewater',
  areaId,
  where,
  script: [],
});

/**
 * The story hooks, named after the story bible's Tidewater beats ("The Sluice"): a hook for each
 * town's arrival, the market guild's and the Order cell's locations, the sluice, the catacomb
 * mosaic (the clue site), the three landmarks and the championship venue.
 */
export const TIDEWATER_HOOKS: readonly StoryHook[] = [
  // The region gate: Cradlewater, the gate village (track ENTRY-tidewater). The region intro,
  // Wren Alder's welcome and, in the first region, the first partner play here.
  hook('tidewater-arrive-cradlewater', 'arrival', 'cradlewater'),
  hook('tidewater-arrive-stiltmoor', 'arrival', 'stiltmoor'),
  hook('tidewater-arrive-lantern-market', 'arrival', 'lantern-market'),
  hook('tidewater-arrive-saltreach', 'arrival', 'saltreach'),
  hook('tidewater-arrive-upriver-mill', 'arrival', 'upriver-mill'),
  hook('tidewater-arrive-delta-crown', 'arrival', 'delta-crown'),
  // Factions: the market guild building the sluice gates, the Order cell sabotaging them.
  hook('tidewater-site-market-guild', 'faction', 'lantern-market', [16, 13, 12, 4]),
  hook('tidewater-site-order-cell', 'faction', 'customs-cellars', [30, 2, 8, 6]),
  hook('tidewater-site-sluice', 'faction', 'eveningtide-flats', [34, 7, 12, 3]),
  // The escalation floods the catacombs; the clue is their mosaic.
  hook('tidewater-site-catacomb-flood', 'faction', 'drowned-catacombs'),
  hook('tidewater-clue-mosaic', 'clue', 'drowned-catacombs', [30, 3, 4, 2]),
  // Landmarks from the region sketch.
  hook('tidewater-landmark-customs-house', 'landmark', 'customs-cellars'),
  hook('tidewater-landmark-lighthouse', 'landmark', 'tidal-lighthouse'),
  hook('tidewater-landmark-mud-volcanoes', 'landmark', 'cinderfen', [10, 10, 34, 8]),
  // The championship venue.
  hook('tidewater-venue-arena', 'venue', 'delta-crown-arena'),
];

const T = townsfolkFor('tidewater');
/** Story flags the towns react to (`TW` in `../story/spine.ts`), written out (see TOWNS.md). */
const GUILD_MET = 'tidewater-guild-met';
const STORY_DONE = 'tidewater-story-done';
const RESCUE_DONE = 'tidewater-rescue-done';
const CLUE_FOUND = 'tidewater-clue';
/** The region's crests, in hall order (`../trainers/plan.ts`). */
const CREST_1 = hallWon('tidewater-hall-stiltmoor');
const CREST_2 = hallWon('tidewater-hall-upriver-mill');
const CREST_3 = hallWon('tidewater-hall-lantern-market');
const CREST_4 = hallWon('tidewater-hall-saltreach');

/**
 * Town services, townsfolk and route travellers (track ENTRY-tidewater): a healer and a store in
 * every town (Stiltmoor's healer is the slice's, `src/game/slice/world.ts`), at least six people
 * with useful lines in each, and a traveller with tips on every route. Short boxes, plain words.
 */
export const TIDEWATER_TOWNSFOLK: readonly TownTrigger[] = [
  // --- Cradlewater, the gate village ---
  ...T.mendingHouse('cradlewater', {
    greeting: ['Welcome to the mending house. Let me see them.'],
    farewell: ['All rested. Come back any time; it’s free.'],
    folk: [
      {
        speaker: 'Ferryman on leave',
        lines: react(
          {
            lines: [
              [
                'Fire partners find Stiltmoor’s water hall hard going.',
                'Grass Kindrels on Glasswater Flats hit water hard.',
              ],
            ],
          },
          {
            flag: CREST_1,
            emote: '!',
            lines: [['You beat Nell? With that team?', 'I owe my brother a fish supper.']],
          },
        ),
      },
      {
        speaker: 'Granny Wil',
        lines: [['Every town has a mending house and a store.', 'Rest is free. Orbs are not.']],
      },
    ],
  }),
  ...T.store('cradlewater', {
    lines: [['Orbs to catch with, salves for scrapes, charms for luck.', 'Stock up before the flats.']],
    folk: [
      {
        speaker: 'Thrifty shopper',
        lines: [['Field Orbs are cheapest. Wear a Kindrel down first,', 'then focus the beam.']],
      },
    ],
  }),
  T.folk('cradlewater', 'wren-alder', 'Wren Alder', {
    flag: STORY_DONE,
    before: [
      ['The mending house has the red roof, up the bank.', 'Stiltmoor is straight on east, then the flats.'],
      ['Come back and see the hatchlings any time.'],
    ],
    after: [['The new gates let the silt through.', 'The shallows are full of hatchlings again. Thank you.']],
  }),
  T.folk(
    'cradlewater',
    'nursery-hand',
    'Nursery hand Pip',
    react(
      {
        lines: [['The young ones sleep under the boardwalk at low tide.', 'The silt keeps them warm.']],
      },
      {
        flag: CREST_1,
        lines: [['A crest already? The hatchlings will want to see.', 'Mind your feet.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['Fresh silt, fat hatchlings.', 'Best season I can remember.']],
      },
    ),
  ),
  T.folk(
    'cradlewater',
    'ferry-porter',
    'Porter Dunn',
    react(
      {
        lines: [
          ['Stiltmoor is straight on, east along the boardwalk.', 'Its hall is across the water.'],
          ['The boatwright on Stiltmoor’s south side keeps skiffs.', 'Students take one.'],
        ],
      },
      {
        flag: CREST_1,
        emote: '!',
        lines: [
          ['Nell’s crest! I carried her bags once.', 'Next hall is Upriver Mill, past the floodplain.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [['Busy boardwalk these days. Trade is back.', 'Good for porters.']],
      },
    ),
  ),
  T.folk(
    'cradlewater',
    'net-mender',
    'Net mender Sal',
    react(
      {
        lines: [
          ['No wild Kindrels in the village. Too much chatter.'],
          ['Walk the saltgrass on Glasswater Flats, past Stiltmoor.', 'Tall pale grass. You can’t miss it.'],
        ],
      },
      {
        flag: GUILD_MET,
        lines: [['You’ve met Marsh? She buys my nets.', 'Pays in fish, mind.']],
      },
      {
        flag: STORY_DONE,
        lines: [['No reeds in my nets this year.', 'The gates must be working.']],
      },
    ),
  ),
  T.folk(
    'cradlewater',
    'tide-watcher',
    'Tide watcher Oma',
    react(
      {
        lines: [
          ['Last spring tide took two houses in Stiltmoor.', 'The guild’s new gates are meant to stop that.'],
          ['Somebody jams them at night. Reeds in the hinges.'],
        ],
      },
      {
        flag: RESCUE_DONE,
        emote: '!',
        lines: [['The catacombs flooded? And you got them out?', 'Good. Good.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The gates held this spring. Silt through, sea out.', 'I still watch. Habit.']],
      },
    ),
  ),
  T.folk('cradlewater', 'basket-weaver', 'Basket weaver Lin', [
    ['I weave reed baskets for the market barges.', 'Lantern Market is past the mangrove. Skiff only.'],
  ]),
  T.folk(
    'cradlewater',
    'skipping-child',
    'Little Tam',
    react(
      {
        lines: [
          ['I counted the planks to Stiltmoor. Two hundred and six!'],
          ['Nell Garrow runs the hall there. She’s the best.', 'Don’t tell her I said so.'],
        ],
      },
      {
        flag: CREST_1,
        emote: '!',
        lines: [['You beat Nell?! Can I hold the crest?', 'Just for a second?']],
      },
      {
        flag: CREST_3,
        lines: [['Three crests! I’m telling everyone.', 'I already told everyone.']],
      },
    ),
  ),
  T.folk('cradlewater', 'old-pilot', 'Old pilot Hew', [
    [
      'Forty years I steered barges in this delta.',
      'Rule one: the tide always wins. Rule two: so does Marsh.',
    ],
  ]),

  // --- Stiltmoor ---
  ...T.mendingHouse('stiltmoor', {
    greeting: ['Hello! Tired Kindrels? Let me look after them.'],
    farewell: ['All better. Good luck at the hall.'],
    folk: [
      {
        speaker: 'Nervous challenger',
        lines: react(
          {
            lines: [
              [
                'Nell’s hall is across the water. Take a skiff from the boatwright.',
                'Rest here before you go, and after.',
              ],
            ],
          },
          {
            flag: CREST_1,
            lines: [['You won? Then I can too.', 'Probably. Maybe tomorrow.']],
          },
        ),
      },
      {
        speaker: 'Stilt builder Gus',
        lines: [['Lose a battle and you wake up in the last', 'mending house you visited. Handy.']],
      },
    ],
  }),
  ...T.store('stiltmoor', {
    lines: [['Orbs, salves and charms. Same stock as Cradlewater, better view.']],
    folk: [
      {
        speaker: 'Careful shopper',
        lines: [['Salves heal on the way. The mending house heals for free.']],
      },
    ],
  }),
  T.folk(
    'stiltmoor',
    'stilt-carpenter',
    'Carpenter Bo',
    react(
      {
        lines: [['I put houses back on new stilts after every flood.', 'Busy year. Too busy.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['No floods, no new stilts.', 'I’m building a boat for fun instead.']],
      },
    ),
  ),
  T.folk('stiltmoor', 'dock-crier', 'Dock crier', [
    [
      'The mending house is the red roof on the net loft, east.',
      'The store has the blue roof, by the landing.',
    ],
    [
      'The hall is on the island south-west, past the boatyard.',
      'The boatwright south of the square has skiffs.',
    ],
  ]),
  T.folk(
    'stiltmoor',
    'hall-watcher',
    'Nell’s biggest fan',
    react(
      {
        lines: [
          ['Nell Garrow runs Stiltmoor Hall: Water and Grass types.'],
          ['Air and Poison moves hit grass hard.', 'Bring one of those, or a few extra levels.'],
        ],
      },
      {
        flag: CREST_1,
        emote: '!',
        lines: [['You beat Nell! I saw it all.', 'Well, I heard it. The splash was huge.']],
      },
    ),
  ),
  T.folk(
    'stiltmoor',
    'fish-seller',
    'Fish seller Rana',
    react(
      { lines: [['Fresh fish! Half price: the floods took my stall twice.']] },
      {
        flag: CREST_1,
        lines: [['A crest winner at my stall! Half price still.', 'Tell your friends.']],
      },
      {
        flag: STORY_DONE,
        lines: [['Fresh fish! Full price again. The gates are holding.']],
      },
    ),
  ),
  T.folk('stiltmoor', 'lamp-lighter', 'Lamplighter Ewan', [
    ['The catacomb stair is on the ruin islet, north-east.', 'No light down there.'],
    ['There’s a glow lantern by the catacomb door in the mangrove.'],
  ]),
  T.folk(
    'stiltmoor',
    'house-mover',
    'House mover Kit',
    react(
      {
        lines: [
          ['When the tide comes we float whole houses to higher stilts.', 'Ropes, barrels and shouting.'],
        ],
      },
      {
        flag: RESCUE_DONE,
        lines: [['Heard you pulled workers out of the catacombs.', 'We’d have floated them out.']],
      },
    ),
  ),
  T.folk('stiltmoor', 'flats-guide', 'Flats guide Moss', [
    ['Glasswater Flats is just east. Saltgrass for Kindrels, mud for boots.'],
    ['Paths from there go on foot to the floodplain and Upriver Mill.'],
  ]),

  // --- Lantern Market ---
  ...T.mendingHouse('lantern-market', {
    greeting: ['Rest a moment. The barges rock, but Kindrels don’t mind.'],
    farewell: ['All better. Mind the gaps between barges.'],
    folk: [
      {
        speaker: 'Sparkburnt trainer',
        lines: [['Jory’s hall fights with sparks.', 'Terra Kindrels shrug them off.']],
      },
      {
        speaker: 'Barge sleeper',
        lines: [['The barges drift, but this house is tied fast.', 'It always ends up in the same spot.']],
      },
    ],
  }),
  ...T.store('lantern-market', {
    lines: [['Orbs, salves and charms. The best stock in the delta, and it floats.']],
    folk: [
      {
        speaker: 'Orb collector',
        lines: [['Shore Orbs work best on water Kindrels.', 'Field Orbs on everything else.']],
      },
    ],
  }),
  T.folk(
    'lantern-market',
    'barge-cook',
    'Barge cook Hollis',
    react(
      {
        lines: [['Fish stew, all day, every day.', 'Marsh pays the guild crews in fish. Nobody complains.']],
      },
      {
        flag: CREST_3,
        emote: '♪',
        lines: [['Jory’s crest? Stew’s on the house.', 'Just this once.']],
      },
    ),
  ),
  T.folk(
    'lantern-market',
    'guild-runner',
    'Guild runner Fay',
    react(
      {
        lines: [
          ['Looking for Guildmistress Marsh? The guild barge, south side.', 'Take the middle pier down.'],
        ],
      },
      {
        flag: GUILD_MET,
        lines: [
          [
            'Marsh says you’re checking the cellars.',
            'They’re under the old customs house, on Eveningtide Flats.',
          ],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [['Marsh smiled today. First time all year.', 'You did that.']],
      },
    ),
  ),
  T.folk(
    'lantern-market',
    'hall-sparker',
    'Jory’s cousin',
    react(
      {
        lines: [
          ['Jory Pask runs the hall here: Electric types, on moving barges.'],
          ['Terra Kindrels don’t feel sparks at all. Bring one if you can.'],
        ],
      },
      {
        flag: CREST_3,
        emote: '!',
        lines: [['You beat Jory? He’ll sulk for a week.', 'I’ll bring him stew.']],
      },
    ),
  ),
  T.folk(
    'lantern-market',
    'net-trader',
    'Net trader Aldo',
    react(
      {
        lines: [['Three jams on the gates this season. Reeds packed tight.', 'Patient work. Odd work.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The gates pass the silt now.', 'Teague checks the channels every spring tide.']],
      },
    ),
  ),
  T.folk('lantern-market', 'old-bargee', 'Old bargee Ruth', [
    ['The Ministry man keeps asking about deep water at Delta Crown.', 'Ships that big don’t fit our delta.'],
  ]),
  T.folk('lantern-market', 'courier', 'Courier Jem', [
    ['Delta Crown is east along the boardwalk. The arena’s there.'],
  ]),

  // --- Saltreach ---
  ...T.mendingHouse('saltreach', {
    greeting: ['Out of the sun, all of you. Water first.'],
    farewell: ['Rested and cool. The dunes will feel easier now.'],
    folk: [
      {
        speaker: 'Stung traveller',
        lines: [['Hesper’s bugs and poisons hurt.', 'Fire burns bugs; Terra shrugs off poison.']],
      },
      {
        speaker: 'Water carrier Nim',
        lines: [['Drink before the dunes. Your Kindrels too.']],
      },
    ],
  }),
  ...T.store('saltreach', {
    lines: [['Salves keep. Orbs keep. Salt keeps everything.']],
    folk: [
      {
        speaker: 'Sandy shopper',
        lines: [['Wide soles for the dunes come from the salt trader, not here.']],
      },
    ],
  }),
  T.folk(
    'saltreach',
    'pan-raker',
    'Pan raker Odo',
    react(
      {
        lines: [
          [
            'Spring tide washed two pans back into the sea.',
            'Gates would help, if somebody stops jamming them.',
          ],
        ],
      },
      {
        flag: CREST_4,
        lines: [['Hesper lost? She’ll take it out on the pans.', 'More salt for us.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The pans stayed dry this spring. First time in years.']],
      },
    ),
  ),
  T.folk('saltreach', 'salt-carter', 'Salt carter Vey', [
    [
      'Delta Crown is east, then north, over the Leeward Dunes.',
      'Get wide soles from the salt trader first.',
    ],
  ]),
  T.folk(
    'saltreach',
    'hall-buzz',
    'Hesper’s old pupil',
    react(
      {
        lines: [
          [
            'Hesper Quayle runs the hall: Bug and Poison types.',
            'Fire burns bugs, and Terra shrugs off poison.',
          ],
        ],
      },
      {
        flag: CREST_4,
        emote: '!',
        lines: [['You beat my old teacher!', 'She’ll say she let you. She didn’t.']],
      },
    ),
  ),
  T.folk('saltreach', 'dune-scout', 'Dune scout Ama', [
    ['The dunes start east of town. There’s a packed track in the middle.', 'Stay on it and you won’t sink.'],
  ]),
  T.folk('saltreach', 'tea-seller', 'Tea seller Brin', [
    ['Salt tea. An acquired taste. I’m still acquiring it.'],
  ]),
  T.folk('saltreach', 'pan-child', 'Pan child Ness', [
    ['If you lick the pans they taste like the sea!', 'Mum says don’t.'],
  ]),

  // --- Upriver Mill ---
  ...T.mendingHouse('upriver-mill', {
    greeting: ['Sit by the stove a while. Let me see them.'],
    farewell: ['There. Fit for the floodplain or the pass.'],
    folk: [
      {
        speaker: 'Tired twin-fighter',
        lines: [['The mill hall battles in pairs.', 'Rest here between tries.']],
      },
      {
        speaker: 'Stove warmer Ott',
        lines: [['Headwater Pass is cold. Rest here before the climb.']],
      },
    ],
  }),
  ...T.store('upriver-mill', {
    lines: [['Orbs, salves and charms. Climbers buy the lot.']],
    folk: [
      {
        speaker: 'Climber shopping',
        lines: [['Buy salves before the pass. Nobody sells them up there.']],
      },
    ],
  }),
  T.folk(
    'upriver-mill',
    'miller-apprentice',
    'Miller’s apprentice Jo',
    react(
      {
        lines: [['The wheel grinds rice from the floodplain. Two tons a week.', 'When it floods, none.']],
      },
      {
        flag: STORY_DONE,
        lines: [['Three tons this week! The wheel never stopped.']],
      },
    ),
  ),
  T.folk(
    'upriver-mill',
    'twin-fan',
    'Vane twins’ fan',
    react(
      {
        lines: [['Our hall battles in pairs: two Kindrels a side.', 'Bring a team that covers each other.']],
      },
      {
        flag: CREST_2,
        emote: '!',
        lines: [['You split the Vanes! Nobody does that.', 'I need to sit down.']],
      },
    ),
  ),
  T.folk('upriver-mill', 'pass-climber', 'Climber Rhee', [
    ['Headwater Pass is north. The ice hall is below the cliffs.'],
    ['The cliffs need a hooked line. The millwright keeps them.'],
  ]),
  T.folk(
    'upriver-mill',
    'race-watcher',
    'Mill hand Corra',
    react(
      { lines: [['Floods back the mill race up. The wheel stops dead.']] },
      {
        flag: CREST_2,
        lines: [['The twins lost? They’ll be grinding all night.', 'They grind when they sulk.']],
      },
      {
        flag: STORY_DONE,
        lines: [['Gates downstream, silt through the channels.', 'The wheel’s turning fine.']],
      },
    ),
  ),
  T.folk('upriver-mill', 'rice-farmer', 'Rice farmer Sung', [
    ['The floodplain is west. The tall rice hides plenty of Kindrels.'],
  ]),
  T.folk('upriver-mill', 'herder', 'Herder Abe', [
    ['The fields flood, the herds move uphill, the herds move back.', 'Every spring. You get used to it.'],
  ]),

  // --- Delta Crown ---
  ...T.mendingHouse('delta-crown', {
    greeting: ['Big day at the arena? Let me look at them first.'],
    farewell: ['Ready. Go and give the crowd a show.'],
    folk: [
      {
        speaker: 'Bracket hopeful',
        lines: [['The bracket is long. Rest between rounds.']],
      },
      {
        speaker: 'Arena regular Pell',
        lines: [['Lose in the arena and you wake up here, not out on the dunes.']],
      },
    ],
  }),
  ...T.store('delta-crown', {
    lines: [['Orbs, salves and charms. Arena prices, sorry.']],
    folk: [
      {
        speaker: 'Grumbling shopper',
        lines: [['Arena prices. I come anyway.']],
      },
    ],
  }),
  T.folk(
    'delta-crown',
    'arena-porter',
    'Arena porter Dace',
    react(
      {
        lines: [['The championship opens once the delta’s trouble is settled.', 'Nobody argues with Marsh.']],
      },
      {
        flag: STORY_DONE,
        emote: '!',
        lines: [['The bracket is open! The arena doors are up the main road.']],
      },
    ),
  ),
  T.folk(
    'delta-crown',
    'canal-boatman',
    'Canal boatman Rui',
    react(
      {
        lines: [['The canal runs from the quay to the avenue.', 'Deep enough for a skiff. Not for a ship.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The berth plan is off, they say. The channel stays shallow.', 'Suits my boat.']],
      },
    ),
  ),
  T.folk('delta-crown', 'crown-gardener', 'Gardener Ros', [
    ['Mangrove cuttings, for the riverbanks. They hold the mud in place.'],
  ]),
  T.folk('delta-crown', 'ticket-seller', 'Ticket seller Mo', [
    ['Sixty-four trainers in the bracket. The High Council waits at the top.'],
  ]),
  T.folk('delta-crown', 'retired-trainer', 'Retired trainer Fitz', [
    ['Forty years of brackets. My advice? Rest your team before every round.'],
  ]),
  T.folk('delta-crown', 'channel-fisher', 'Channel fisher Una', [
    ['Lantern Market is west along the boardwalk. The dunes are south.'],
  ]),

  // --- Route travellers ---
  T.folk('glasswater-flats', 'tide-hiker', 'Mudflat hiker', [
    ['Walk through the saltgrass and Kindrels jump out.', 'Wear one down, then focus an orb.'],
  ]),
  T.folk('glasswater-flats', 'flats-traveller', 'Flats wayfarer', [
    ['East on foot: Ricegrass Floodplain, then Upriver Mill.'],
    ['By skiff: the mangrove to the north, Eveningtide Flats to the south.'],
  ]),
  T.folk('ricegrass-floodplain', 'dike-hiker', 'Dike walker', [
    ['Stay on the dike road and the rice leaves you be.', 'Upriver Mill is east, at the end of it.'],
  ]),
  T.folk('rootwater-mangrove', 'mangrove-traveller', 'Root wader', [
    ['A glow lantern lies by the catacomb door, up the north path.', 'The dark galleries need one.'],
  ]),
  T.folk('fogreed-maze', 'maze-traveller', 'Lost traveller', [
    ['Lost? Everyone is. Lantern Market is out the far east side.', 'Keep the mangrove at your back.'],
  ]),
  T.folk('eveningtide-flats', 'lighthouse-hiker', 'Lighthouse walker', [
    ['The lighthouse is east. The old customs house is south-west.', 'Its cellars are dark. Bring a light.'],
    ['Saltreach is east along the track.'],
  ]),
  T.folk('headwater-pass', 'pass-hiker', 'Frostbitten hiker', [
    ['The ice hall is east, below the cliffs.'],
    ['Cinderfen is over the cliff band.', 'You need a hooked line from Upriver Mill.'],
  ]),
  T.folk('cinderfen', 'vent-hiker', 'Steam-damp hiker', [
    ['The mud here is hot. Stay on the paths.', 'The fire hall is north-east. Water moves do well there.'],
    ['The wild ones here are tough.', 'If they knock you flat, come back with more crests.'],
  ]),
  T.folk('leeward-dunes', 'dune-traveller', 'Sand-blown traveller', [
    ['Delta Crown is north, up the packed track.', 'Saltreach is back west.'],
  ]),
];

// NPC-REGION: living NPCs (track NPC-REGION, `planning/npc-core/HOWTO.md`). Gifts, a catching
// tutor, the region's side quest and the new town folk who react to the crests. Their NPC
// objects, wanderers and pickups are in the area files.

/** The side quest: the gatekeeper wants to know who jams the sluice gates with reeds. */
export const GATE_REEDS_QUEST = sideQuest('tidewater', {
  id: 'gate-reeds',
  title: 'Reeds in the gates',
  giver: { area: 'stiltmoor', npc: 'gatekeeper', speaker: 'Gatekeeper Ilse' },
  ask: [
    ['Reeds in my gate hinges again. Packed in tight.', 'Somebody cut them. But who?'],
    ['Ask Tam the reed cutter on Glasswater Flats.', 'He knows every reed in the delta.'],
  ],
  reminder: [['Seen Tam yet? He cuts reeds on the flats,', 'south of the lagoon.']],
  find: {
    kind: 'talk',
    area: 'glasswater-flats',
    npc: 'reed-cutter',
    speaker: 'Reed cutter Tam',
    lines: [
      ['Ilse sent you? Show me. Hm.', 'These were snapped, not cut. Bundled with tar twine.'],
      ['That’s no accident. Someone packs them on purpose.', 'Tell her to watch the gates at night.'],
    ],
    otherwise: [['Reeds for baskets, reeds for roofs.', 'Mind the sharp ends.']],
    label: 'Ask the reed cutter on Glasswater Flats about the reeds.',
  },
  returnLabel: 'Tell Gatekeeper Ilse in Stiltmoor what the reed cutter said.',
  thanks: [['Snapped and tied on purpose? I knew it.', 'Here. You earned this.']],
  reward: { item: 'weighted-band' },
  after: [['I watch the gates at night now.', 'A Weighted Band makes hits land harder. Use it well.']],
});
/** Every Tidewater side quest (the region loader reads `*_QUESTS`); see `./quests.ts`. */
export const TIDEWATER_QUESTS = [GATE_REEDS_QUEST.quest, ...TOWNLIFE_QUESTS.map((q) => q.quest)];

/**
 * The spots a quest has the player inspect (signs, not people): the gnawed stilt on the Wrack
 * and the jam in the mill race. Kept apart from the people below, whose tests check NPCs.
 */
export const TIDEWATER_QUEST_SPOTS: readonly TownTrigger[] = [WRACK_QUEST, WHEEL_QUEST].flatMap((q) =>
  q.triggers.filter((t) => t.target !== q.triggers[0]?.target),
);

export const TIDEWATER_LIVING_FOLK: readonly TownTrigger[] = [
  ...GATE_REEDS_QUEST.triggers,
  // TOWNLIFE-tidewater: every quest's giver, and the person a talk errand finds.
  ...TOWNLIFE_QUESTS.flatMap((q) => q.triggers).filter((t) => !TIDEWATER_QUEST_SPOTS.includes(t)),

  // --- Cradlewater: starter gifts and the catching tutor ---
  T.gift('cradlewater', 'orb-giver', 'Orb maker Bette', {
    before: [['A new trainer! Here, take some Field Orbs.', 'Everyone starts with a few.']],
    item: 'field-orb',
    qty: 5,
    after: [['Focus an orb’s beam on a worn-out wild Kindrel.', 'Fresh ones break free.']],
  }),
  T.gift('cradlewater', 'salve-aunt', 'Auntie Mae', {
    before: [['Off to the flats? Not without these.']],
    item: 'mending-salve',
    qty: 3,
    after: [['A salve heals on the road.', 'The mending house heals for free.']],
  }),
  T.gift('cradlewater', 'old-captain', 'Captain Orla', {
    before: [['Win Nell Garrow’s crest in Stiltmoor,', 'and I’ll give you something good.']],
    item: 'keen-orb',
    qty: 3,
    after: [['Keen Orbs hold better than Field Orbs.', 'Save them for the ones you really want.']],
    when: CREST_1,
  }),
  T.folk('cradlewater', 'catch-tutor', 'Catcher Wendel', [
    ['Want to catch Kindrels? Three tips.', 'One: wear it down first. Low health, easier catch.'],
    ['Two: a sleeping or slowed Kindrel is easier still.', 'Status moves help a lot.'],
    ['Three: Field Orbs to start, Keen Orbs hold better.', 'Shore Orbs suit water Kindrels out here.'],
  ]),

  // --- Stiltmoor ---
  T.gift('stiltmoor', 'dock-cook', 'Dock cook Hattie', {
    before: [['Off to the hall? Take a Stamina Draught or two.', 'Drink one mid-battle when you’re worn.']],
    item: 'stamina-draught',
    qty: 2,
    after: [['Hall battles run long. Pace yourself.']],
  }),
  T.folk(
    'stiltmoor',
    'gull-child',
    'Gull chaser Rob',
    react(
      {
        lines: [['The gulls steal Rana’s fish. I chase them.', 'They come back. I chase them again.']],
      },
      {
        flag: CREST_1,
        emote: '!',
        lines: [['You’ve got Nell’s crest!', 'Can you chase gulls with it?']],
      },
    ),
  ),

  // --- Lantern Market ---
  T.gift('lantern-market', 'barge-netter', 'Barge netter Coll', {
    before: [['Water Kindrels slip out of plain orbs.', 'Take these Shore Orbs.']],
    item: 'shore-orb',
    qty: 3,
    after: [['Shore Orbs work best near water.', 'Which, here, is everywhere.']],
  }),
  T.folk(
    'lantern-market',
    'deckhand',
    'Deckhand Pru',
    react(
      { lines: [['Jump the gaps between barges. Don’t look down.']] },
      {
        flag: CREST_1,
        lines: [['Nell’s crest on your bag? Nice.', 'Jory will want to see that.']],
      },
      {
        flag: CREST_3,
        emote: '♪',
        lines: [['You beat Jory on his own deck!', 'Drinks are on the guild.']],
      },
    ),
  ),

  // --- Saltreach ---
  T.gift('saltreach', 'brine-healer', 'Brine healer Asa', {
    before: [['Poison from Hesper’s bugs? Take these.']],
    item: 'remedy-tonic',
    qty: 2,
    after: [['A Remedy Tonic heals and clears poison.', 'Keep one for the hall.']],
  }),
  T.folk(
    'saltreach',
    'gull-watcher',
    'Gull watcher Sefa',
    react(
      { lines: [['The gulls sit on the pans when rain is coming.']] },
      {
        flag: CREST_2,
        lines: [['Two crests? The gulls are impressed.', 'I can tell.']],
      },
      {
        flag: CREST_4,
        emote: '!',
        lines: [['Hesper’s crest too! Four now?', 'The gulls are speechless.']],
      },
    ),
  ),

  // --- Upriver Mill ---
  T.gift('upriver-mill', 'old-miller', 'Old miller Garth', {
    before: [['Pairs battles knock two down at once.', 'Take these, just in case.']],
    item: 'rekindle-spark',
    qty: 2,
    after: [['A Rekindle Spark wakes a fainted Kindrel.', 'Half health, but awake.']],
  }),
  T.folk(
    'upriver-mill',
    'flour-child',
    'Floury Bea',
    react(
      { lines: [['I help at the mill. I’m covered in flour.', 'Always.']] },
      {
        flag: CREST_1,
        lines: [['You’ve got a crest! Do I get one for helping?']],
      },
      {
        flag: CREST_2,
        emote: '!',
        lines: [['You beat the twins!', 'They let me watch them sulk.']],
      },
    ),
  ),

  // --- Delta Crown ---
  T.gift('delta-crown', 'arena-steward', 'Arena steward Pia', {
    before: [['Every challenger gets a welcome pack.', 'Deep Salves. You’ll need them.']],
    item: 'deep-salve',
    qty: 3,
    after: [['Deep Salves heal more than plain ones.', 'Save them for the bracket.']],
  }),
  T.folk(
    'delta-crown',
    'arena-fan',
    'Arena fan Bix',
    react(
      {
        lines: [['I’ve seen every final for ten years.', 'Front row. Always.']],
      },
      {
        flag: CREST_4,
        lines: [['Four crests already? I’ll save you a seat.']],
      },
      {
        flag: STORY_DONE,
        emote: '!',
        lines: [['You settled the delta! Now win the bracket.', 'I’ll be cheering.']],
      },
    ),
  ),

  // --- TOWNLIFE-tidewater: the people of the new rooms and the local person in each service room ---
  T.folk(
    'cradlewater-mending-house',
    'hatchling-sitter',
    'Hatchling sitter Lou',
    react(
      { lines: [['Shh. The little ones sleep in the baskets', 'until the tide turns.']] },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The silt is back and the shallows are warm.', 'They sleep outside again. I miss them.']],
      },
    ),
  ),
  T.folk('stiltmoor-mending-house', 'net-gran', 'Net mender Gwen', [
    ['I mend the house nets while the healer mends you.', 'Same knots, mostly.'],
  ]),
  T.folk(
    'stiltmoor',
    'wrack-boy',
    'Wrack boy Dez',
    react(
      {
        lines: [
          ['Something gnaws the stilts out here at night.', 'I hear it crunch. Fen says it’s nothing.'],
        ],
      },
      {
        flag: WRACK_QUEST.flags.done,
        emote: '!',
        lines: [['You caught the gnawer! Fen told everyone.', 'I’m naming that stilt after you.']],
      },
    ),
  ),
  T.folk(
    'stiltmoor-tide-office',
    'tide-clerk',
    'Tide clerk Imre',
    react(
      { lines: [['Every tide is in this book.', 'The spring tides are in red. There is a lot of red.']] },
      {
        flag: RESCUE_DONE,
        lines: [['The old sluice by the catacomb stair gave way.', 'I logged it. I hate logging that.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The spring tide came and the gates held.', 'First line in black ink all year.']],
      },
    ),
  ),
  T.folk('lantern-market-mending-house', 'lamp-tender', 'Lamp tender Oona', [
    ['I keep the ring’s lanterns lit. Every one of them.', 'Tide rocks them out; I light them again.'],
  ]),
  T.folk('lantern-market-store', 'lantern-haggler', 'Haggler Bess', [
    ['I never pay the first price. Or the second.', 'The clerk hides when she sees me.'],
  ]),
  T.folk(
    'lantern-market-guild',
    'guild-clerk',
    'Guild clerk Petrus',
    react(
      { lines: [['The guildmistress is on deck.', 'The gangway is on the south side of the ring.']] },
      {
        flag: GUILD_MET,
        lines: [['Marsh wants proof about the cellars.', 'She’ll pay in fish. She always pays in fish.']],
      },
      {
        flag: STORY_DONE,
        lines: [['New plans: gates with channels under them.', 'Twice the price. Marsh signed anyway.']],
      },
    ),
  ),
  T.folk(
    'lantern-market-guild',
    'gate-engineer',
    'Gate engineer Sabine',
    react(
      {
        lines: [
          [
            'I drew these gates. Somebody wrote in the margin.',
            '"Where does the silt go?" I can’t answer it.',
          ],
        ],
      },
      {
        flag: CLUE_FOUND,
        emote: '!',
        lines: [['Channels under the gates, like the old sluices?', 'Why didn’t I think of that?']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [
          ['The silt goes through now. Somebody wrote', '"thank you" in the margin. Same handwriting.'],
        ],
      },
    ),
  ),
  T.folk('saltreach-mending-house', 'fan-keeper', 'Fan keeper Ilo', [
    ['Wave, wave, wave. It’s cooler in here', 'than anywhere else in town. You’re welcome.'],
  ]),
  T.folk(
    'saltreach-panhouse',
    'pan-clerk',
    'Ledger keeper Rhoda',
    react(
      {
        lines: [
          ['Two pans lost on the seaward side this spring.', 'The ledger doesn’t forgive. Neither do I.'],
        ],
      },
      {
        flag: PANS_QUEST.flags.done,
        lines: [['No salt missing this week. I checked twice.', 'Then a third time, for luck.']],
      },
    ),
  ),
  T.folk('saltreach-panhouse', 'reeve-child', 'Reeve’s son Tomas', [
    ['Dad counts salt in his sleep. I can hear him.', 'Forty-one, forty-two, forty-three...'],
  ]),
  T.folk('upriver-mill-mending-house', 'bread-baker', 'Baker Huw', [
    ['Rice bread, still warm, for anyone going up the pass.', 'It’s cold up there. Bread helps.'],
  ]),
  T.folk('upriver-mill-store', 'rope-coiler', 'Rope coiler Mags', [
    ['Every coil checked twice. A frayed line', 'on the headwater cliffs is no joke.'],
  ]),
  T.folk(
    'upriver-mill-millhouse',
    'miller-vane',
    'Miller Vane',
    react(
      { lines: [['My twins run the hall. I run the stones.', 'Both of us grind.']] },
      {
        flag: CREST_2,
        emote: '!',
        lines: [['You beat my two? They’ll sulk at the stones all week.', 'Good for the flour, at least.']],
      },
    ),
  ),
  T.folk(
    'upriver-mill-millhouse',
    'sack-hauler',
    'Sack hauler Ivo',
    react(
      { lines: [['Every sack has its farm’s mark on it.', 'When it floods, the marks wash off. Chaos.']] },
      {
        flag: WHEEL_QUEST.flags.done,
        lines: [['The wheel is turning again. Back to the sacks.', 'Thank you. I think.']],
      },
    ),
  ),
  T.folk('delta-crown-mending-house', 'bracket-medic', 'Bracket medic Yara', [
    ['I look after the teams that lose in the bracket.', 'Busy job. Please don’t make it busier.'],
  ]),
  T.folk('delta-crown-store', 'ticket-tout', 'Ticket tout Spiro', [
    ['Front-row seats for the final! No? Middle row?', 'Back row? Standing? I’m flexible.'],
  ]),
  T.folk(
    'ricegrass-floodplain',
    'dike-farmer',
    'Dike farmer Ana',
    react(
      {
        lines: [
          ['The spring tide broke the dike last month.', 'We stack sandbags. The sea stacks more water.'],
          ['Gates would save the paddies, the guild says.', 'The silt feeds them too, the Order says.'],
        ],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The new gates let the silt through and kept the sea out.', 'My paddies stayed rice.']],
      },
    ),
  ),
  T.folk(
    'rootwater-mangrove',
    'nest-counter',
    'Nest counter Juna',
    react(
      {
        lines: [['Forty nests on this bank last year. Thirty-one now.', 'Less silt, fewer nests.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['Thirty-eight nests and climbing.', 'The silt is coming back down the channels.']],
      },
    ),
  ),
  // --- Roadside healers (owner decision v0.73): they heal, but are never a wake-up point ---
  T.healFolk(
    'fogreed-maze',
    'camp-nurse',
    'Camp nurse Linnet',
    ['You found the cutters’ camp. Sit down.', 'The fog stays thin over this clearing. Nobody knows why.'],
    ['There. Rested and dry, more or less.', 'Lantern Market is east; its mending house is on the ring.'],
  ),
  T.healFolk(
    'cinderfen',
    'spring-medic',
    'Spring medic Tovah',
    ['The vents keep this ash warm all night.', 'Let me see your team while they soak it up.'],
    ['Good as new. Mind the hot mud.', 'The nearest mending house is Upriver Mill, back over the pass.'],
  ),
];
