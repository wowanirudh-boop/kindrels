/**
 * Fjord Isles scripts: the travel-item hand-overs, the named story hooks the story track binds
 * its scenes to (`FJORD_STORY_HOOKS`), and (track ENTRY-fjord) the region intro at the gate
 * village, plus townsfolk in every town and the people inside each town's mending house and
 * store (`FJORD_TOWNSFOLK`; track WD-fjord, owner direction v0.62).
 */
import type { EventCmd } from '../../../../src/contracts/story';
import { storeId } from '../../../_lib/services';
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';
import { FJORD_STORE_BUYER } from './store-buyer';

export const FJORD_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'harrowhaven-boatwright',
    on: 'interact',
    areaId: 'harrowhaven',
    target: 'boatwright',
    region: 'fjord',
    script: [
      {
        cmd: 'say',
        speaker: 'Boatwright',
        lines: ['Take a skiff from the rack by my shed.', 'Stand up, paddle slow, and the fjord is yours.'],
      },
    ],
  },
  {
    id: 'beaconholm-keeper',
    on: 'interact',
    areaId: 'beaconholm',
    target: 'lighthouse-keeper',
    region: 'fjord',
    script: [
      {
        cmd: 'say',
        speaker: 'Keeper',
        lines: ['Take the spare lantern by the tower.', 'The sea caves under the town are dark.'],
      },
    ],
  },
];

/** What a story hook marks. The story track attaches scripts to these ids; none has content yet. */
export type FjordHookKind = 'arrival' | 'faction' | 'clue' | 'venue';

export interface FjordStoryHook {
  /** Stable id: the story track binds its scripts to it. */
  id: string;
  kind: FjordHookKind;
  /** The area the hook lives in; the object (if any) is an id in that area. */
  areaId: string;
  /** The area object the player meets there, when there is one. */
  objectId?: string;
  /** What the sketch or the story bible's outline puts here. */
  note: string;
}

export const FJORD_STORY_HOOKS: readonly FjordStoryHook[] = [
  {
    id: 'fjord.arrive.harrowhaven',
    kind: 'arrival',
    areaId: 'harrowhaven',
    note: 'Arrival: the harbourmaster meets the player (the gate village Gullwick is just west).',
  },
  { id: 'fjord.arrive.pinecrest', kind: 'arrival', areaId: 'pinecrest', note: 'Town arrival.' },
  { id: 'fjord.arrive.beaconholm', kind: 'arrival', areaId: 'beaconholm', note: 'Town arrival.' },
  { id: 'fjord.arrive.steamholt', kind: 'arrival', areaId: 'steamholt', note: 'Town arrival.' },
  { id: 'fjord.arrive.northsound', kind: 'arrival', areaId: 'northsound', note: 'Town arrival.' },
  {
    id: 'fjord.faction.beacon',
    kind: 'faction',
    areaId: 'beaconholm',
    objectId: 'lighthouse-keeper',
    note: 'The lighthouse: the Liberation Front frees its Kindrels; the light goes dark.',
  },
  {
    id: 'fjord.faction.church',
    kind: 'faction',
    areaId: 'kelp-sound',
    objectId: 'church-sign',
    note: 'The drowned church: a Front lieutenant waits there.',
  },
  {
    id: 'fjord.faction.mine',
    kind: 'faction',
    areaId: 'copper-mine',
    objectId: 'rail-sign',
    note: 'The old copper mine: a fishing cartel works Kindrels to exhaustion.',
  },
  {
    id: 'fjord.clue.isolated-lineage',
    kind: 'clue',
    areaId: 'sea-caves',
    objectId: 'clue-site',
    note: 'The sea-cave grotto: Kindrels that evolved differently in isolation.',
  },
  {
    id: 'fjord.venue.northsound',
    kind: 'venue',
    areaId: 'northsound',
    objectId: 'arena-sign',
    note: 'The championship venue: the arena yard.',
  },
];

// ---- Region intro (track ENTRY-fjord) ----------------------------------------------------------

/** Set once the gate intro has played to its end. */
export const FJORD_INTRO_FLAG = 'fjord-intro-seen';

const GREETER = 'Gatekeeper Brenna';

const sayBox = (speaker: string | undefined, ...lines: string[]): EventCmd =>
  speaker === undefined ? { cmd: 'say', lines } : { cmd: 'say', speaker, lines };

/**
 * The region intro: a short title card on black, then the gatekeeper's welcome (what the isles
 * are like, the trouble now, the healer, the first hall and what to bring) and a first goal.
 * It runs once, the first time the player walks in through the hub's arch.
 */
export const FJORD_INTRO_SCRIPT: readonly EventCmd[] = [
  { cmd: 'fade', to: 'out', ms: 400 },
  sayBox(undefined, 'The Fjord Isles.', 'Cold sea, tall cliffs, and a lighthouse gone dark.'),
  { cmd: 'fade', to: 'in', ms: 400 },
  sayBox(GREETER, 'Welcome to the Fjord Isles! I’m Brenna.', 'I keep the gate here in Gullwick.'),
  sayBox(GREETER, 'Out here it’s islands, cliffs and cold water.', 'Boats get you most places.'),
  sayBox(
    GREETER,
    'Bad week to come, though. The Beaconholm lighthouse went dark.',
    'The evening ferry hit the rocks. Folk blame the Liberation Front.',
  ),
  sayBox(
    GREETER,
    'Kindrels worn out? Our mender is in the red-roofed house,',
    'just up from this gate. Healing is free.',
  ),
  sayBox(
    GREETER,
    'The first hall is in Harrowhaven, just east. It uses Water and Ice.',
    'Electric moves do well there. Catch a few Kindrels on Harrow Strand first.',
  ),
  sayBox(
    undefined,
    'New goal: walk east to Harrowhaven.',
    'Harbourmaster Kett will meet you at the harbour.',
  ),
  { cmd: 'setFlag', flag: FJORD_INTRO_FLAG },
];

// Shorthand `then`, as the story scripts build an `if` (a `then:` key reads as a thenable).
const then = FJORD_INTRO_SCRIPT;

/** The intro as an enter-area trigger on the gate village (the story triggers carry it). */
export const FJORD_INTRO_TRIGGER = {
  id: 'fjord-intro',
  on: 'enterArea' as const,
  areaId: 'gullwick',
  region: 'fjord' as const,
  when: `!${FJORD_INTRO_FLAG}`,
  script: [{ cmd: 'if', when: `!${FJORD_INTRO_FLAG}`, then, else: [] }] as readonly EventCmd[],
};

// ---- Town services and townsfolk (track ENTRY-fjord) ------------------------------------------

const T = townsfolkFor('fjord');
/** Story flags the towns react to (`FJ` in `../story/spine.ts`; content may not import it here). */
const ARRIVED = 'fjord-arrived';
const BEACON_SEEN = 'fjord-lighthouse-visited';
const MINE_FOUND = 'fjord-mine-found';
const STORY_DONE = 'fjord-story-done';

/**
 * At least six townsfolk in every Fjord town, the gate village first, and inside each town's
 * mending house (the healer, two visitors) and store (the clerk, two customers). Lines are short
 * and point somewhere: the mender, where the wild Kindrels are, the next hall and its
 * type, and the region's trouble (the dark lighthouse). Lines that change switch on the region's
 * own story flags.
 */
export const FJORD_TOWNSFOLK: readonly TownTrigger[] = [
  // ---- Gullwick, the gate village.
  // The mending house (red roof, by the gate) and the store (blue roof), track WD-fjord.
  ...T.mendingHouse('gullwick', {
    healer: 'Mender Ailsa',
    greeting: ['Come in out of the wind. Let me see them.'],
    farewell: ['All rested. Warm paws, every one.'],
    folk: [
      {
        speaker: 'Ferry passenger',
        lines: [
          ['Rest here before you go east.', 'The Harrowhaven hall uses Water and Ice.'],
          ['Electric moves hit Water Kindrels hard.', 'Catch one first, if you can.'],
        ],
      },
      {
        speaker: 'Gull keeper',
        lines: [
          ['A Kindrel that fainted still comes with you.', 'One rest here and it’s back on its feet.'],
          ['Lose a battle and it costs a few marks.', 'Never more than 200. Then you wake up here.'],
        ],
      },
    ],
  }),
  ...T.store('gullwick', {
    clerk: 'Net shed keeper',
    lines: [['Orbs to catch with, salves to heal with.', 'Stock up before the strand.']],
    folk: [
      {
        speaker: 'Fisher',
        lines: [['Wear a wild Kindrel down before you throw.', 'A tired one stays in the orb.']],
      },
    ],
  }),
  T.folk(storeId('gullwick'), FJORD_STORE_BUYER, 'Pier cook', [
    ['Five salves cost less trouble than one long walk back.', 'I always carry a handful.'],
  ]),
  T.folk('gullwick', 'gate-greeter', GREETER, {
    flag: ARRIVED,
    before: [['Harrowhaven is straight east along the street.', 'Kett will meet you at the harbour.']],
    after: [
      [
        'Back again? The mender is under the red roof, just up there.',
        'The arch home is right behind me, west.',
      ],
    ],
  }),
  T.folk('gullwick', 'trail-warden', 'Trail warden', [
    ['Wild Kindrels? Not in Gullwick. We keep the grass short.'],
    ['Go through Harrowhaven to Harrow Strand.', 'They hide in the pink sea-thrift.'],
  ]),
  T.folk('gullwick', 'old-skipper', 'Old skipper', {
    flag: STORY_DONE,
    before: [
      ['Forty years I sailed by that lighthouse.', 'Never saw it dark. Not one night.'],
      ['Somebody should go up to Beaconholm and ask why.'],
    ],
    after: [['The lamp is lit again. I watched it from my step.', 'I slept like a pup.']],
  }),
  T.folk('gullwick', 'net-mender', 'Net mender', [
    ['Mind the pier boards. Half of them are older than me.'],
    ['Water Kindrels swim right up to the posts at dusk.'],
  ]),
  T.folk('gullwick', 'ferry-runner', 'Ferry runner', {
    flag: ARRIVED,
    before: [['The ferry’s stuck on the Harrow rocks. Everyone’s talking about it.', 'Kett knows the most.']],
    after: [
      ['You met Kett? Then you know as much as me.', 'Beaconholm is up the Cliff Walk, north of the moor.'],
    ],
  }),
  T.folk('gullwick', 'gull-watcher', 'Gull watcher', [
    ['Air Kindrels ride the wind off the cliffs.', 'The third hall, on the Cliff Walk, is full of them.'],
  ]),
  T.folk('gullwick', 'baker', 'Baker', [
    ['Fish buns, warm from the oven. The gulls want one too.'],
    ['The Harrowhaven hall master buys a dozen every week.'],
  ]),
  T.folk('gullwick', 'pier-child', 'Pier child', [
    ['I’m going to be a hall master. Water type, like Sigrun.'],
    ['Sigrun’s hall is in Harrowhaven. It sleets in there. Indoors!'],
  ]),

  // ---- Harrowhaven: the harbour town and the first hall.
  // The mending house (red roof, next to the hall) and the store (blue roof), track WD-fjord.
  ...T.mendingHouse('harrowhaven', {
    healer: 'Harbour mender',
    greeting: ['Salt spray and hall battles. Sit, and let them rest.'],
    farewell: ['All better. The hall is next door when you’re ready.'],
    folk: [
      {
        speaker: 'Hall challenger',
        lines: [
          ['Sigrun’s Water Kindrels hate Electric moves.', 'Her Ice ones give way to Fire.'],
          ['I lost twice. Walk out, rest here, walk back in.', 'It’s only a few steps.'],
        ],
      },
      {
        speaker: 'Deckhand',
        lines: [
          ['Harrow Strand is east, past the end of the street.', 'Wild Kindrels hide in the pink thrift.'],
        ],
      },
    ],
  }),
  ...T.store('harrowhaven', {
    clerk: 'Chandler',
    lines: {
      flag: STORY_DONE,
      before: [['Orbs, salves and charms. Rope too, if you want it.', 'Ferry’s down, so prices are up.']],
      after: [['Orbs, salves and charms. Prices are back down.', 'The ferry’s running again.']],
    },
    folk: [
      {
        speaker: 'Sailor',
        lines: [['The boatwright by the town sign has reed skiffs.', 'With one, you can cross the water.']],
      },
    ],
  }),
  T.folk(storeId('harrowhaven'), FJORD_STORE_BUYER, 'Harbour cook', [
    ['Buy salves before the hall, not after.', 'You can’t shop in the middle of a battle.'],
  ]),
  T.folk('harrowhaven', 'fish-seller', 'Fish seller', {
    flag: BEACON_SEEN,
    before: [['No ferry, no buyers. My fish just sit here.', 'Somebody fix that lighthouse.']],
    after: [['They say the Front let the lamp Kindrels go.', 'Gone free, and the boats go blind.']],
  }),
  T.folk('harrowhaven', 'hall-fan', 'Hall fan', [
    ['The hall’s right there. Sigrun uses Water and Ice.', 'Sigrun calls up sleet that wears you down.'],
    ['Electric moves hit her Water Kindrels hard.', 'Fire Kindrels melt the Ice ones.'],
  ]),
  T.folk('harrowhaven', 'ferry-clerk', 'Ferry clerk', {
    flag: STORY_DONE,
    before: [
      ['No ferries until the lighthouse is lit.', 'Captains won’t pass the rocks in the dark.'],
      ['Beaconholm is a long way: over the moor, then up the Cliff Walk.'],
    ],
    after: [['Ferries run on time again. Well. Nearly on time.']],
  }),
  T.folk('harrowhaven', 'rope-maker', 'Rope maker', [
    ['East of town is Harrow Strand. Wild Kindrels live in the thrift.'],
    ['Get a skiff from the boatwright and the water opens up too.'],
  ]),
  T.folk('harrowhaven', 'pier-angler', 'Angler', [
    ['Nothing biting. The fish don’t like a dark coast either.'],
    ['Odd thing: my lines keep coming up with copper dust on them.'],
  ]),
  T.folk('harrowhaven', 'harbour-gossip', 'Harbour gossip', {
    flag: MINE_FOUND,
    before: [
      ['Orrin Tallow owns half the boats and the old mine.', 'Funny how he’s never at the harbour now.'],
    ],
    after: [['Kindrels working double shifts in that mine. I had no idea.', 'Nobody did. Or nobody asked.']],
  }),
  T.folk('harrowhaven', 'weather-watcher', 'Weather watcher', [
    ['Squall twice a day here, morning and dusk.', 'Bring something warm. For you and your team.'],
  ]),

  // ---- Pinecrest: the forest town and the ghost hall.
  // The mending house (red roof) and the store (blue roof), west of the trail, track WD-fjord.
  ...T.mendingHouse('pinecrest', {
    healer: 'Hut mender',
    greeting: ['Cold hands? Cold Kindrels? Sit by the stove.'],
    farewell: ['Warm and rested. The ghost hall won’t scare them now.'],
    folk: [
      {
        speaker: 'Snowed-in hiker',
        lines: [
          ['The glacier trail is north, past the town.', 'Rest here first. Nobody heals you on the ice.'],
        ],
      },
      {
        speaker: 'Night walker',
        lines: [['Ghost Kindrels shrug off Normal moves.', 'Bring a Dark or Ghost move to the hall.']],
      },
    ],
  }),
  ...T.store('pinecrest', {
    clerk: 'Pine store keeper',
    lines: [['Orbs, salves and charms. Grapple lines are at the climbers’ hut.']],
    folk: [
      {
        speaker: 'Climber',
        lines: [['The free grapple line is by the climbers’ hut.', 'Down the street, on the south side.']],
      },
    ],
  }),
  T.folk(storeId('pinecrest'), FJORD_STORE_BUYER, 'Forager', [
    ['The Pine Isles are east of town.', 'Forest Kindrels sleep in the needle litter.'],
  ]),
  T.folk('pinecrest', 'climber', 'Climber', [
    ['Take a grapple line from the hut. It gets you up the cliff walls.'],
    ['The Cliff Walk climbs north from Heather Moor. Beaconholm is at the top.'],
  ]),
  T.folk('pinecrest', 'woodcutter', 'Woodcutter', [
    ['West is Heather Moor. The old copper mine is under it.', 'The mine door is on the moor’s north side.'],
  ]),
  T.folk('pinecrest', 'lantern-kid', 'Lantern kid', [
    ['The hall here is Ghost type. Lights flicker inside.', 'Normal moves pass right through them!'],
    ['Dark moves work, my gran says. So do Ghost ones.'],
  ]),
  T.folk('pinecrest', 'tea-seller', 'Tea seller', {
    flag: BEACON_SEEN,
    before: [['Climbers say the Beaconholm lamp is still dark.', 'Three nights now. Four?']],
    after: [['You’ve been up to the lighthouse? Then go to the mine.', 'Everyone’s whispering about it.']],
  }),
  T.folk('pinecrest', 'resin-tapper', 'Resin tapper', [
    ['Forest Kindrels sleep in the Pine Isles, east of town.', 'Walk soft and they’ll come to you.'],
  ]),
  T.folk('pinecrest', 'glacier-guide', 'Glacier guide', [
    ['North trail goes up to the glacier field.', 'Ice Kindrels up there. Wrap up warm.'],
  ]),
  T.folk('pinecrest', 'old-climber', 'Old climber', [
    ['I’ve climbed every cliff on the isles.', 'Now I just climb into bed early.'],
  ]),

  // ---- Beaconholm: the lighthouse town and the metal hall.
  // The mending house (red roof, by the lighthouse) and the store (blue roof), track WD-fjord.
  ...T.mendingHouse('beaconholm', {
    healer: 'Cliff mender',
    greeting: ['Long climb up here. Let them rest a while.'],
    farewell: ['Rested. Don’t go down to the sea caves without a lantern.'],
    folk: [
      {
        speaker: 'Caver',
        lines: [
          ['The sea caves are pitch dark.', 'Keeper Morrow by the lighthouse has a lantern for you.'],
          ['There’s a Tide Lung down there somewhere.', 'With it, you can dive in the kelp.'],
        ],
      },
      {
        speaker: 'Lamp boy',
        lines: [['The hall next door is Metal type.', 'Fire, Terra and Fighting moves dent them best.']],
      },
    ],
  }),
  ...T.store('beaconholm', {
    clerk: 'Lamp store keeper',
    lines: {
      flag: STORY_DONE,
      before: [['Orbs, salves and charms. Lamp oil’s sold out.', 'Everyone wants their own light now.']],
      after: [['Orbs, salves and charms. Lamp oil back in stock.']],
    },
    folk: [
      {
        speaker: 'Cave guide',
        lines: [
          ['The cave stair is below the boat sheds, south-west.', 'Stock up here. There’s no shop below.'],
        ],
      },
    ],
  }),
  T.folk(storeId('beaconholm'), FJORD_STORE_BUYER, 'Kelp diver', [
    ['A Rekindle Spark wakes a fainted Kindrel.', 'Handy far from a mending house.'],
  ]),
  T.folk('beaconholm', 'smith', 'Smith', [
    ['The hall next door is Metal type. Tough as anvils.', 'Fire, Terra and Fighting moves dent them best.'],
  ]),
  T.folk('beaconholm', 'miner-wife', 'Miner’s wife', {
    flag: MINE_FOUND,
    before: [
      ['My husband works the copper mine. Double shifts now.', 'So do the Kindrels. They come home grey.'],
    ],
    after: [
      ['They’ve stopped the double shifts. He’s home for supper.', 'The Kindrels sleep in the warm now.'],
    ],
  }),
  T.folk('beaconholm', 'leaflet-reader', 'Leaflet reader', [
    ['“Ask your Kindrels.” That’s all the Front’s leaflet says.', 'I did. Mine just wanted lunch.'],
  ]),
  T.folk('beaconholm', 'fog-watcher', 'Fog watcher', {
    flag: STORY_DONE,
    before: [
      ['The lighthouse is just up there. Keeper Morrow is by the door.'],
      ['Ask her what happened. She’ll tell it straight.'],
    ],
    after: [['The lamp burns oil now. Not as bright. Bright enough.']],
  }),
  T.folk('beaconholm', 'shed-hand', 'Boat shed hand', [
    ['The sea caves stair is right by the sheds here.', 'Take a lantern. The keeper keeps spares.'],
  ]),
  T.folk('beaconholm', 'net-hauler', 'Net hauler', [
    ['The kelp beds south of here are thick with Water Kindrels.'],
    ['A skiff takes you over. A Tide Lung takes you under.'],
  ]),

  // ---- Steamholt: the spa town and the fire hall.
  // The mending house (red roof, west end) and the store (blue roof, east end), track WD-fjord.
  ...T.mendingHouse('steamholt', {
    healer: 'Spa mender',
    greeting: ['A warm soak fixes most things. Let them in.'],
    farewell: ['Soaked and rested. Mind the hot rocks outside.'],
    folk: [
      {
        speaker: 'Burned trainer',
        lines: [['Fire moves can leave a Kindrel burned.', 'A rest here clears burns too, not just HP.']],
      },
      {
        speaker: 'Dune runner',
        lines: [
          [
            'Get the sand treads at the spa before the flats.',
            'You can’t cross the deep black sand without them.',
          ],
        ],
      },
    ],
  }),
  ...T.store('steamholt', {
    clerk: 'Spa store keeper',
    lines: [['Orbs, salves and charms. A Remedy Tonic clears a burn.']],
    folk: [
      {
        speaker: 'Bath attendant',
        lines: [['Water and Rock moves cool the fire hall down.', 'Bring one of each if you can.']],
      },
    ],
  }),
  T.folk(storeId('steamholt'), FJORD_STORE_BUYER, 'Vent guide', [
    ['Fire Kindrels nest by the steam grates, west of town.', 'Catch one before you face the hall.'],
  ]),
  T.folk('steamholt', 'bather', 'Bather', [
    ['The hall here is Fire type. Hot temper, warm welcome.'],
    ['Water and Rock moves cool them off.'],
  ]),
  T.folk('steamholt', 'spa-cook', 'Spa cook', [
    ['I boil eggs in the hot spring. Six minutes exactly.', 'Want one? No? More for me.'],
  ]),
  T.folk('steamholt', 'vent-tender', 'Vent tender', [
    ['West is the vent fields. Fire Kindrels nest by the steam grates.'],
  ]),
  T.folk('steamholt', 'resting-miner', 'Resting miner', {
    flag: MINE_FOUND,
    before: [['Shift keeper said come up for a soak.', 'My Kindrel fell asleep before I got my boots off.']],
    after: [['No more double shifts. I still come for the soak.', 'Habit. Good habit.']],
  }),
  T.folk('steamholt', 'towel-runner', 'Towel runner', [
    ['Take the sand treads by the spa. You’ll need them on the black dunes.'],
  ]),
  T.folk('steamholt', 'dune-walker', 'Dune walker', [
    ['East is the Basalt Flats, black sand. Then Northsound.', 'The championship is there.'],
  ]),

  // ---- Northsound: the championship town and the doubles hall.
  // The mending house (red roof, east of the arena) and the store (blue roof), track WD-fjord.
  ...T.mendingHouse('northsound', {
    healer: 'Arena mender',
    greeting: ['Big day ahead? Let me get them ready.'],
    farewell: ['Fit to fight. Good luck in there.'],
    folk: [
      {
        speaker: 'Doubles player',
        lines: [['The hall here sends out two at once.', 'A move that hits both of them saves turns.']],
      },
      {
        speaker: 'Retired champion',
        lines: [
          ['Rest before the hall and before the arena.', 'It’s free, and the door is just up the street.'],
        ],
      },
    ],
  }),
  ...T.store('northsound', {
    clerk: 'Arena store keeper',
    lines: [['Orbs, salves and charms. Buy salves. Lots of salves.']],
    folk: [
      {
        speaker: 'Bracket hopeful',
        lines: [['A Whole Tonic heals all of a Kindrel’s HP.', 'Dear, but worth it for the last fights.']],
      },
    ],
  }),
  T.folk(storeId('northsound'), FJORD_STORE_BUYER, 'Herring buyer', [
    ['A Remedy Tonic heals half and clears a status.', 'Good when sleep or a burn won’t go.'],
  ]),
  T.folk('northsound', 'arena-fan', 'Arena fan', {
    flag: STORY_DONE,
    before: [
      ['The championship opens once the isles are calm again.', 'Nobody cheers with the lighthouse dark.'],
    ],
    after: [
      ['The arena is open! Sixty-four trainers, one bracket.', 'Walk through the gate when you’re ready.'],
    ],
  }),
  T.folk('northsound', 'ferry-pilot', 'Ferry pilot', [
    ['The hall here fights in pairs. Two on two.', 'Pick two Kindrels that cover each other.'],
  ]),
  T.folk('northsound', 'herring-seller', 'Herring seller', [
    ['Herring! Fresh herring! Good luck herring!', 'It’s the same herring. Luck is extra.'],
  ]),
  T.folk('northsound', 'council-watcher', 'Council watcher', [
    ['Beat the bracket and you face the High Council.', 'Then the champion. Rest up first.'],
  ]),
  T.folk('northsound', 'bracket-keeper', 'Bracket keeper', [
    ['I chalk up the results. I’ve got a space for your name.'],
  ]),
  T.folk('northsound', 'net-weaver', 'Net weaver', [
    ['Head of the fjord, this is. The water ends here.', 'Everything else starts.'],
  ]),
];
