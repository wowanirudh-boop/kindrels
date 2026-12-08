/**
 * Tidewater scripts: functional lines only (the story is gated on owner decision M3, and
 * trainers are track T24's), plus the named, empty story hooks the story track fills (track
 * S4 and later). Hooks carry no dialogue; their scripts are empty lists.
 */
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';
import { FLOAT_QUEST } from './quests';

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
          'The hall is across the water, north. The channels are yours.',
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
  hook('tidewater-site-market-guild', 'faction', 'lantern-market', [18, 19, 8, 5]),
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
        speaker: 'Visitor',
        lines: [
          [
            'Fire partners find Stiltmoor’s water hall hard going.',
            'Grass Kindrels on Glasswater Flats hit water hard.',
          ],
        ],
      },
      {
        speaker: 'Resident',
        lines: [['Every town has a mending house. Look for the red roof.', 'The store has the blue one.']],
      },
    ],
  }),
  ...T.store('cradlewater', {
    lines: [['Orbs to catch with, salves for scrapes, charms for luck.', 'Stock up before the flats.']],
    folk: [
      { speaker: 'Shopper', lines: [['Field Orbs are cheapest. Wear a Kindrel down first,', 'then throw.']] },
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
  T.folk('cradlewater', 'nursery-hand', 'Nursery hand', [
    ['The young ones sleep under the boardwalk at low tide.', 'The silt keeps them warm. Mind your feet.'],
  ]),
  T.folk('cradlewater', 'ferry-porter', 'Porter', [
    [
      'Stiltmoor is straight on, east along the boardwalk.',
      'Its hall is across the water. You need a skiff.',
    ],
    ['The boatwright on Stiltmoor’s south side keeps a rack of skiffs.', 'Students take one.'],
  ]),
  T.folk('cradlewater', 'net-mender', 'Net mender', [
    ['No wild Kindrels in the village. Too much chatter.'],
    [
      'Walk through the saltgrass on Glasswater Flats, past Stiltmoor.',
      'Tall pale grass. You can’t miss it.',
    ],
  ]),
  T.folk('cradlewater', 'tide-watcher', 'Tide watcher', {
    flag: STORY_DONE,
    before: [
      ['Last spring tide took two houses in Stiltmoor.', 'The guild’s new gates are meant to stop that.'],
      ['Somebody jams them at night. Reeds in the hinges.'],
    ],
    after: [['The gates held this spring. Silt through, sea out.', 'I still watch. Habit.']],
  }),
  T.folk('cradlewater', 'basket-weaver', 'Basket weaver', [
    ['I weave reed baskets for the market barges.', 'Lantern Market is past the mangrove. Skiff only.'],
  ]),
  T.folk('cradlewater', 'skipping-child', 'Child', [
    ['I counted the planks to Stiltmoor. Two hundred and six!'],
    ['Nell Garrow runs the hall there. She’s the best.', 'Don’t tell her I said so.'],
  ]),
  T.folk('cradlewater', 'old-pilot', 'Old pilot', [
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
        speaker: 'Visitor',
        lines: [
          [
            'Nell’s hall is across the water. Take a skiff from the boatwright.',
            'Rest here before you go, and after.',
          ],
        ],
      },
      {
        speaker: 'Resident',
        lines: [
          [
            'The red roof is the mending house in every town.',
            'Lose a battle and you wake up in the last one you visited.',
          ],
        ],
      },
    ],
  }),
  ...T.store('stiltmoor', {
    lines: [['Orbs, salves and charms. Same stock as Cradlewater, better view.']],
    folk: [{ speaker: 'Shopper', lines: [['Salves heal on the way. The mending house heals for free.']] }],
  }),
  T.folk('stiltmoor', 'stilt-carpenter', 'Carpenter', [
    ['I put houses back on new stilts after every flood.', 'Busy year. Too busy.'],
  ]),
  T.folk('stiltmoor', 'dock-crier', 'Dock crier', [
    [
      'The mending house is the red roof on the north pier.',
      'The store has the blue roof, by the boardwalk.',
    ],
    ['The hall is across the water, north.', 'The boatwright on the south pier has skiffs.'],
  ]),
  T.folk('stiltmoor', 'hall-watcher', 'Hall fan', [
    ['Nell Garrow runs Stiltmoor Hall: Water and Grass types.'],
    ['Air and Poison moves hit grass hard and water fairly.', 'Bring one of those, or a few extra levels.'],
  ]),
  T.folk('stiltmoor', 'fish-seller', 'Fish seller', {
    flag: STORY_DONE,
    before: [['Fresh fish! Half price: the floods took my stall twice.']],
    after: [['Fresh fish! Full price again. The gates are holding.']],
  }),
  T.folk('stiltmoor', 'lamp-lighter', 'Lamplighter', [
    ['The catacomb stair is up north, across the water.', 'No light down there.'],
    ['There’s a glow lantern by the catacomb door in the mangrove.'],
  ]),
  T.folk('stiltmoor', 'house-mover', 'House mover', [
    ['When the tide comes we float whole houses to higher stilts.', 'Ropes, barrels and a lot of shouting.'],
  ]),
  T.folk('stiltmoor', 'flats-guide', 'Flats guide', [
    ['Glasswater Flats is just east. Saltgrass for Kindrels, mud for boots.'],
    ['Paths from there go on foot to the floodplain and Upriver Mill.'],
  ]),

  // --- Lantern Market ---
  ...T.mendingHouse('lantern-market', {
    greeting: ['Rest a moment. The barges rock, but Kindrels don’t mind.'],
    farewell: ['All better. Mind the gaps between barges.'],
    folk: [
      { speaker: 'Visitor', lines: [['Jory’s hall fights with sparks.', 'Terra Kindrels shrug them off.']] },
      {
        speaker: 'Resident',
        lines: [['The barges drift, but this house is tied fast.', 'It always ends up in the same spot.']],
      },
    ],
  }),
  ...T.store('lantern-market', {
    lines: [['Orbs, salves and charms. The best stock in the delta, and it floats.']],
    folk: [
      {
        speaker: 'Shopper',
        lines: [['Shore Orbs work best on water Kindrels.', 'Field Orbs on everything else.']],
      },
    ],
  }),
  T.folk('lantern-market', 'barge-cook', 'Barge cook', [
    ['Fish stew, all day, every day.', 'Marsh pays the guild crews in fish. Nobody complains.'],
  ]),
  T.folk('lantern-market', 'lantern-seller', 'Lantern seller', [
    ['The barges move with the tide. Lanterns help you find them at night.'],
  ]),
  T.folk('lantern-market', 'guild-runner', 'Guild runner', {
    flag: GUILD_MET,
    before: [['Looking for Guildmistress Marsh? The guild barge, south side.', 'Take the middle pier down.']],
    after: [
      [
        'Marsh says you’re checking the cellars.',
        'They’re under the old customs house, on Eveningtide Flats.',
      ],
    ],
  }),
  T.folk('lantern-market', 'hall-sparker', 'Hall fan', [
    ['Jory Pask runs the hall here: Electric types, on moving barges.'],
    ['Terra Kindrels don’t feel sparks at all. Bring one if you can.'],
  ]),
  T.folk('lantern-market', 'net-trader', 'Net trader', {
    flag: STORY_DONE,
    before: [['Three jams on the gates this season. Reeds packed tight.', 'Patient work. Odd work.']],
    after: [
      ['The gates pass the silt now.', 'Teague checks the channels every spring tide. Odd, but it works.'],
    ],
  }),
  T.folk('lantern-market', 'old-bargee', 'Old bargee', [
    ['The Ministry man keeps asking about deep water at Delta Crown.', 'Ships that big don’t fit our delta.'],
  ]),
  T.folk('lantern-market', 'courier', 'Courier', [
    ['Delta Crown is east along the boardwalk. The arena’s there.'],
  ]),

  // --- Saltreach ---
  ...T.mendingHouse('saltreach', {
    greeting: ['Out of the sun, all of you. Water first.'],
    farewell: ['Rested and cool. The dunes will feel easier now.'],
    folk: [
      {
        speaker: 'Visitor',
        lines: [['Hesper’s bugs and poisons hurt.', 'Fire burns bugs; Terra shrugs off poison.']],
      },
      { speaker: 'Resident', lines: [['Drink before the dunes. Your Kindrels too.']] },
    ],
  }),
  ...T.store('saltreach', {
    lines: [['Salves keep. Orbs keep. Salt keeps everything.']],
    folk: [
      { speaker: 'Shopper', lines: [['Wide soles for the dunes come from the salt trader, not here.']] },
    ],
  }),
  T.folk('saltreach', 'pan-raker', 'Pan raker', {
    flag: STORY_DONE,
    before: [
      ['Spring tide washed two pans back into the sea.', 'Gates would help, if somebody stops jamming them.'],
    ],
    after: [['The pans stayed dry this spring. First time in years.']],
  }),
  T.folk('saltreach', 'salt-carter', 'Salt carter', [
    [
      'Delta Crown is east, then north, over the Leeward Dunes.',
      'Get wide soles from the salt trader first.',
    ],
  ]),
  T.folk('saltreach', 'hall-buzz', 'Hall fan', [
    ['Hesper Quayle runs the hall: Bug and Poison types.', 'Fire burns bugs, and Terra shrugs off poison.'],
  ]),
  T.folk('saltreach', 'dune-scout', 'Dune scout', [
    ['The dunes start east of town. There’s a packed track in the middle.', 'Stay on it and you won’t sink.'],
  ]),
  T.folk('saltreach', 'tea-seller', 'Tea seller', [['Salt tea. An acquired taste. I’m still acquiring it.']]),
  T.folk('saltreach', 'pan-child', 'Child', [
    ['If you lick the pans they taste like the sea!', 'Mum says don’t.'],
  ]),

  // --- Upriver Mill ---
  ...T.mendingHouse('upriver-mill', {
    greeting: ['Sit by the stove a while. Let me see them.'],
    farewell: ['There. Fit for the floodplain or the pass.'],
    folk: [
      { speaker: 'Visitor', lines: [['The mill hall battles in pairs.', 'Rest here between tries.']] },
      { speaker: 'Resident', lines: [['Headwater Pass is cold. Rest here before the climb.']] },
    ],
  }),
  ...T.store('upriver-mill', {
    lines: [['Orbs, salves and charms. Climbers buy the lot.']],
    folk: [{ speaker: 'Shopper', lines: [['Buy salves before the pass. Nobody sells them up there.']] }],
  }),
  T.folk('upriver-mill', 'miller-apprentice', 'Miller’s apprentice', [
    ['The wheel grinds rice from the floodplain. Two tons a week.', 'When it floods, none. Then I bail.'],
  ]),
  T.folk('upriver-mill', 'twin-fan', 'Hall fan', [
    ['Our hall battles in pairs: two Kindrels a side.', 'Bring a team that covers each other’s weak spots.'],
  ]),
  T.folk('upriver-mill', 'pass-climber', 'Climber', [
    ['Headwater Pass is north. The ice hall is below the cliffs.'],
    ['The cliffs need a hooked line. The millwright keeps them.'],
  ]),
  T.folk('upriver-mill', 'race-watcher', 'Mill hand', {
    flag: STORY_DONE,
    before: [['Floods back the mill race up. The wheel stops dead.']],
    after: [['Gates downstream, silt through the channels.', 'The wheel’s turning fine.']],
  }),
  T.folk('upriver-mill', 'rice-farmer', 'Rice farmer', [
    ['The floodplain is west. The tall rice hides plenty of Kindrels.'],
  ]),
  T.folk('upriver-mill', 'herder', 'Herder', [
    ['The fields flood, the herds move uphill, the herds move back.', 'Every spring. You get used to it.'],
  ]),

  // --- Delta Crown ---
  ...T.mendingHouse('delta-crown', {
    greeting: ['Big day at the arena? Let me look at them first.'],
    farewell: ['Ready. Go and give the crowd a show.'],
    folk: [
      { speaker: 'Visitor', lines: [['The bracket is long. Rest between rounds.']] },
      { speaker: 'Resident', lines: [['Lose in the arena and you wake up here, not out on the dunes.']] },
    ],
  }),
  ...T.store('delta-crown', {
    lines: [['Orbs, salves and charms. Arena prices, sorry.']],
    folk: [{ speaker: 'Shopper', lines: [['Arena prices. I come anyway.']] }],
  }),
  T.folk('delta-crown', 'arena-porter', 'Arena porter', {
    flag: STORY_DONE,
    before: [['The championship opens once the delta’s trouble is settled.', 'Nobody argues with Marsh.']],
    after: [['The bracket is open! The arena doors are straight up the main road.']],
  }),
  T.folk('delta-crown', 'ship-spotter', 'Ship spotter', [
    ['That surveyor keeps measuring the channel.', 'What sails in forty-two feet of water? Nothing we own.'],
  ]),
  T.folk('delta-crown', 'crown-gardener', 'Gardener', [
    ['Mangrove cuttings, for the riverbanks. They hold the mud in place.'],
  ]),
  T.folk('delta-crown', 'ticket-seller', 'Ticket seller', [
    ['Sixty-four trainers in the bracket. The High Council waits at the top.'],
  ]),
  T.folk('delta-crown', 'retired-trainer', 'Retired trainer', [
    ['Forty years of brackets. My advice? Rest your team before every round.'],
  ]),
  T.folk('delta-crown', 'channel-fisher', 'Fisher', [
    ['Lantern Market is west along the boardwalk. The dunes are south.'],
  ]),

  // --- Route travellers ---
  T.folk('glasswater-flats', 'tide-hiker', 'Hiker', [
    ['Walk through the saltgrass and Kindrels jump out.', 'Wear one down, then throw an orb.'],
  ]),
  T.folk('glasswater-flats', 'flats-traveller', 'Traveller', [
    ['East on foot: Ricegrass Floodplain, then Upriver Mill.'],
    ['By skiff: the mangrove to the north, Eveningtide Flats to the south.'],
  ]),
  T.folk('ricegrass-floodplain', 'dike-hiker', 'Hiker', [
    ['Stay on the dike road and the rice leaves you be.', 'Upriver Mill is east, at the end of it.'],
  ]),
  T.folk('rootwater-mangrove', 'mangrove-traveller', 'Traveller', [
    ['A glow lantern lies by the catacomb door, up the north path.', 'The dark galleries need one.'],
  ]),
  T.folk('fogreed-maze', 'maze-traveller', 'Traveller', [
    ['Lost? Everyone is. Lantern Market is out the far east side.', 'Keep the mangrove at your back.'],
  ]),
  T.folk('eveningtide-flats', 'lighthouse-hiker', 'Hiker', [
    ['The lighthouse is east. The old customs house is south-west.', 'Its cellars are dark. Bring a light.'],
    ['Saltreach is east along the track.'],
  ]),
  T.folk('headwater-pass', 'pass-hiker', 'Hiker', [
    ['The ice hall is east, below the cliffs.'],
    ['Cinderfen is over the cliff band.', 'You need a hooked line from Upriver Mill.'],
  ]),
  T.folk('cinderfen', 'vent-hiker', 'Hiker', [
    ['The mud here is hot. Stay on the paths.', 'The fire hall is north-east. Water moves do well there.'],
  ]),
  T.folk('leeward-dunes', 'dune-traveller', 'Traveller', [
    ['Delta Crown is north, up the packed track.', 'Saltreach is back west.'],
  ]),
];

/** Tidewater's side quests (track NPC-CORE; the region loader reads `*_QUESTS`). */
export const TIDEWATER_QUESTS = [FLOAT_QUEST.quest];

/**
 * Track NPC-CORE's demos, one per feature (`planning/npc-core/HOWTO.md`): a gift, a person who
 * reacts to the story and the first crest in order, the side quest's fisher, and a camp medic on
 * Glasswater Flats. Kept apart from `TIDEWATER_TOWNSFOLK`, whose people read only story flags.
 */
export const TIDEWATER_NPC_LIFE: readonly TownTrigger[] = [
  T.gift('cradlewater', 'shell-collector', 'Shell collector', {
    before: [['You’re new! Every new student gets a gift from me.']],
    item: 'mending-salve',
    qty: 3,
    after: [['Salves heal on the road.', 'The mending house up the bank heals for free.']],
  }),
  T.folk(
    'cradlewater',
    'harbour-gossip',
    'Gossip',
    react(
      { lines: [['New face! Nell’s hall in Stiltmoor is across the water.', 'You’ll need a skiff.']] },
      { flag: GUILD_MET, lines: [['You met Guildmistress Marsh? She pays her crews in fish.']] },
      {
        flag: hallWon('tidewater-hall-stiltmoor'),
        emote: '!',
        lines: [['Is that Nell’s Tide Crest? Already!', 'The Vanes at Upriver Mill are next, I hear.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The gates held this spring. Everyone says it was you.']],
      },
    ),
  ),
  ...FLOAT_QUEST.triggers,
  T.healFolk(
    'glasswater-flats',
    'flats-medic',
    'Camp medic',
    ['Long walk from Stiltmoor? Let me see your team.'],
    ['All rested. Mind the mud, and the tide.'],
  ),
];
