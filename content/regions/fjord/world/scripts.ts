/**
 * Fjord Isles scripts: the travel-item hand-overs, the named story hooks the story track binds
 * its scenes to (`FJORD_STORY_HOOKS`), and (track ENTRY-fjord) the region intro at the gate
 * village, plus townsfolk in every town and the people inside each town's mending house and
 * store (`FJORD_TOWNSFOLK`; track WD-fjord, owner direction v0.62).
 */
import type { EventCmd } from '../../../../src/contracts/story';
import { storeId } from '../../../_lib/services';
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';
import { FJORD_HALL_TRIALS } from './hall-trials';
import { FJORD_STORE_BUYER } from './store-buyer';
import { FJORD_TOWNLIFE_QUEST_FOLK, FJORD_TOWNLIFE_QUESTS } from './townlife';

export * from './townlife';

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
  ...FJORD_HALL_TRIALS,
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
const CLUE = 'fjord-clue';
const LIEUTENANT_BEATEN = 'fjord-lieutenant-beaten';
const HALE_BEATEN = 'fjord-hale-beaten';
/** The six crests, in hall order (a won hall sets `hall-<id>-won`). */
const CREST = {
  squall: hallWon('harrow-hall'),
  hush: hallWon('pinecrest-hall'),
  gale: hallWon('windroost-hall'),
  anvil: hallWon('beaconholm-hall'),
  ember: hallWon('steamholt-hall'),
  pairs: hallWon('northsound-hall'),
};

/**
 * At least six townsfolk in every Fjord town, the gate village first, and inside each town's
 * mending house (the healer, two visitors) and store (the clerk, two customers). Lines are short
 * and point somewhere: the mender, where the wild Kindrels are, the next hall and its
 * type, and the region's trouble (the dark lighthouse). Lines that change switch on the region's
 * own story flags.
 */
export const FJORD_TOWNSFOLK: readonly TownTrigger[] = [
  // ---- Gullwick, the gate village.
  // The mending house (red roof, by the gate) and the store (blue roof, above the cove), track WD-fjord.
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
    before: [
      [
        'Harrowhaven is east: up the cliff stair, along the cliff road.',
        'Kett will meet you at the harbour.',
      ],
    ],
    after: [
      [
        'Back again? The mender is under the red roof, just up there.',
        'The arch home is right behind me, west.',
      ],
    ],
  }),
  T.folk(
    'gullwick',
    'trail-warden',
    'Trail warden Bo',
    react(
      {
        lines: [
          ['Wild Kindrels? Not in Gullwick. We keep the grass short.'],
          ['Go through Harrowhaven to Harrow Strand.', 'They hide in the pink sea-thrift.'],
        ],
      },
      {
        flag: CREST.squall,
        lines: [['Sigrun’s crest already? Then the moor is next.', 'Pinecrest is past it, east.']],
      },
      {
        flag: STORY_DONE,
        lines: [['Even the strand feels calmer now.', 'The Kindrels sleep in the thrift again.']],
      },
    ),
  ),
  T.folk(
    'gullwick',
    'old-skipper',
    'Old skipper Hallvar',
    react(
      {
        lines: [
          ['Forty years I sailed by that lighthouse.', 'Never saw it dark. Not one night.'],
          ['Somebody should go up to Beaconholm and ask why.'],
        ],
      },
      {
        flag: BEACON_SEEN,
        lines: [
          ['You went up to the lighthouse? And?', 'Freed the lamp Kindrels… Well. I never asked them.'],
        ],
      },
      {
        flag: HALE_BEATEN,
        emote: '!',
        lines: [['Hale herself? You stood up to her?', 'Then tell me the lamp comes back.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The lamp is lit again. I watched it from my step.', 'I slept like a pup.']],
      },
    ),
  ),
  T.folk(
    'gullwick',
    'net-mender',
    'Net mender Wenche',
    react(
      {
        lines: [
          ['Mind the pier boards. Half of them are older than me.'],
          ['Water Kindrels swim right up to the posts at dusk.'],
        ],
      },
      {
        flag: CREST.squall,
        emote: '!',
        lines: [['Is that the Squall Crest? Let me see!', 'Sigrun mended nets here as a girl.']],
      },
      { flag: STORY_DONE, lines: [['Boats in, nets full. Like the old days.']] },
    ),
  ),
  T.folk(
    'gullwick',
    'ferry-runner',
    'Ferry runner Jens',
    react(
      { lines: [['The ferry’s stuck on the Harrow rocks.', 'Kett at the harbour knows the most.']] },
      {
        flag: ARRIVED,
        lines: [
          [
            'You met Kett? Then you know as much as me.',
            'Beaconholm is up the Cliff Walk, north of the moor.',
          ],
        ],
      },
      {
        flag: MINE_FOUND,
        lines: [
          ['Tallow’s mine, working Kindrels double?', 'I ran his parcels for years. Never looked inside.'],
        ],
      },
      { flag: STORY_DONE, lines: [['The ferry’s off the rocks! I run tickets again.']] },
    ),
  ),
  T.folk('gullwick', 'gull-watcher', 'Gull watcher Aslak', [
    ['Air Kindrels ride the wind off the cliffs.', 'The third hall, on the Cliff Walk, is full of them.'],
  ]),
  T.folk(
    'gullwick',
    'baker',
    'Baker Sunna',
    react(
      {
        lines: [
          ['Fish buns, warm from the oven. The gulls want one too.'],
          ['The Harrowhaven hall master buys a dozen every week.'],
        ],
      },
      { flag: CREST.squall, emote: '♪', lines: [['You beat Sigrun? Ha! She’ll want two dozen buns now.']] },
    ),
  ),
  T.folk('gullwick', 'pier-child', 'Little Oda', [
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
        speaker: 'Hall challenger Mats',
        lines: react(
          {
            lines: [
              ['Sigrun’s Water Kindrels hate Electric moves.', 'Her Ice ones give way to Fire.'],
              ['I lost twice. Walk out, rest here, walk back in.', 'It’s only a few steps.'],
            ],
          },
          {
            flag: CREST.squall,
            emote: '!',
            lines: [['You won the crest first try? Show me how!', 'No, wait. Don’t. I want to work it out.']],
          },
        ),
      },
      {
        speaker: 'Deckhand',
        lines: [['Harrow Strand is east, at the end of the quay.', 'Wild Kindrels hide in the pink thrift.']],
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
        lines: [
          [
            'The boatwright’s shed is at the west end of the quay.',
            'A reed skiff from there, and you can cross the water.',
          ],
        ],
      },
    ],
  }),
  T.folk(storeId('harrowhaven'), FJORD_STORE_BUYER, 'Harbour cook', [
    ['Buy salves before the hall, not after.', 'You can’t shop in the middle of a battle.'],
  ]),
  T.folk(
    'harrowhaven',
    'fish-seller',
    'Fish seller Brit',
    react(
      { lines: [['No ferry, no buyers. My fish just sit here.', 'Somebody fix that lighthouse.']] },
      {
        flag: BEACON_SEEN,
        lines: [['They say the Front let the lamp Kindrels go.', 'Gone free, and the boats go blind.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['Buyers again! Fresh cod, fresh cod!', 'For you, half price.']],
      },
    ),
  ),
  T.folk(
    'harrowhaven',
    'hall-fan',
    'Hall fan Tobias',
    react(
      {
        lines: [
          ['The hall’s right there. Sigrun uses Water and Ice.', 'She calls up sleet that wears you down.'],
          ['Electric moves hit her Water Kindrels hard.', 'Fire Kindrels melt the Ice ones.'],
        ],
      },
      {
        flag: CREST.squall,
        emote: '!',
        lines: [
          ['You beat Sigrun! I saw the sleet stop!', 'Next is Pinecrest. Ghost type. Bring Dark moves.'],
        ],
      },
      {
        flag: CREST.hush,
        lines: [['Two crests! I’m keeping a list.', 'Windroost Hall is on the Cliff Walk.']],
      },
    ),
  ),
  T.folk(
    'harrowhaven',
    'ferry-clerk',
    'Ferry clerk Agnes',
    react(
      {
        lines: [
          ['No ferries until the lighthouse is lit.', 'Captains won’t pass the rocks in the dark.'],
          ['Beaconholm is a long way: over the moor, then up the Cliff Walk.'],
        ],
      },
      {
        flag: LIEUTENANT_BEATEN,
        lines: [['Word is you cleared the drowned church.', 'Then the beacon is next. Go careful.']],
      },
      { flag: STORY_DONE, lines: [['Ferries run on time again. Well. Nearly on time.']] },
    ),
  ),
  T.folk('harrowhaven', 'rope-maker', 'Rope maker Kjersti', [
    ['East of town is Harrow Strand. Wild Kindrels live in the thrift.'],
    ['Get a skiff from the boatwright and the water opens up too.'],
  ]),
  T.folk(
    'harrowhaven',
    'pier-angler',
    'Angler Finn',
    react(
      {
        lines: [
          ['Nothing biting. The fish don’t like a dark coast either.'],
          ['Odd thing: my lines keep coming up with copper dust on them.'],
        ],
      },
      {
        flag: MINE_FOUND,
        lines: [['Copper dust from the mine. I knew it!', 'Runs down the stream into the harbour.']],
      },
      { flag: STORY_DONE, lines: [['Clean water, and the fish are back.', 'Got a bite already. Hush now.']] },
    ),
  ),
  T.folk(
    'harrowhaven',
    'harbour-gossip',
    'Gossip Ragna',
    react(
      {
        lines: [
          ['Orrin Tallow owns half the boats and the old mine.', 'Funny how he’s never at the harbour now.'],
        ],
      },
      {
        flag: CREST.squall,
        lines: [['The new crest holder! Everyone saw you go in.', 'Sigrun bought buns to cheer up.']],
      },
      {
        flag: MINE_FOUND,
        lines: [['Kindrels working double shifts in that mine.', 'Nobody knew. Or nobody asked.']],
      },
      {
        flag: CLUE,
        lines: [['Odd Kindrels in the sea caves, they say.', 'Cut off for ages. Different colours.']],
      },
    ),
  ),
  T.folk('harrowhaven', 'weather-watcher', 'Weather watcher Leif', [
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
        lines: [
          [
            'The free grapple line hangs at the climbers’ hut,',
            'up by the glacier trail, north of the ring road.',
          ],
        ],
      },
    ],
  }),
  T.folk(storeId('pinecrest'), FJORD_STORE_BUYER, 'Forager', [
    ['The Pine Isles are east of town.', 'Forest Kindrels sleep in the needle litter.'],
  ]),
  T.folk(
    'pinecrest',
    'climber',
    'Climber Henrik',
    react(
      {
        lines: [
          ['Take a grapple line from the hut. It gets you up the cliff walls.'],
          ['The Cliff Walk climbs north from Heather Moor. Beaconholm is at the top.'],
        ],
      },
      {
        flag: CREST.gale,
        lines: [['You beat Brynja on the cliffs? In that wind?', 'Beaconholm is just up the walk now.']],
      },
    ),
  ),
  T.folk('pinecrest', 'woodcutter', 'Woodcutter Arvid', [
    ['West is Heather Moor. The old copper mine is under it.', 'The mine door is on the moor’s north side.'],
  ]),
  T.folk(
    'pinecrest',
    'lantern-kid',
    'Lantern kid Pip',
    react(
      {
        lines: [
          ['The hall here is Ghost type. Lights flicker inside.', 'Normal moves pass right through them!'],
          ['Dark moves work, my gran says. So do Ghost ones.'],
        ],
      },
      {
        flag: CREST.squall,
        lines: [['You have Sigrun’s crest! Halvard is harder.', 'He waits. And waits. Then strikes.']],
      },
      {
        flag: CREST.hush,
        emote: '!',
        lines: [['You rang Halvard’s big bell! I heard it!', 'Gran says the ghosts liked you.']],
      },
    ),
  ),
  T.folk(
    'pinecrest',
    'tea-seller',
    'Tea seller Mona',
    react(
      { lines: [['Climbers say the Beaconholm lamp is still dark.', 'Three nights now. Four?']] },
      {
        flag: BEACON_SEEN,
        lines: [
          ['You’ve been up to the lighthouse? Then go to the mine.', 'Everyone’s whispering about it.'],
        ],
      },
      {
        flag: MINE_FOUND,
        lines: [['The mine Kindrels are resting at last.', 'Have a cup on me. Pine needle tea.']],
      },
      { flag: STORY_DONE, lines: [['The lamp burns again. I can see it from the ridge.']] },
    ),
  ),
  T.folk('pinecrest', 'resin-tapper', 'Resin tapper Ylva', [
    ['Forest Kindrels sleep in the Pine Isles, east of town.', 'Walk soft and they’ll come to you.'],
  ]),
  T.folk(
    'pinecrest',
    'glacier-guide',
    'Glacier guide Stig',
    react(
      { lines: [['North trail goes up to the glacier field.', 'Ice Kindrels up there. Wrap up warm.']] },
      {
        flag: CREST.anvil,
        lines: [['Four crests? Then the glacier is your road.', 'Steamholt is down the far side.']],
      },
    ),
  ),
  T.folk('pinecrest', 'old-climber', 'Old climber Gudmund', [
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
        lines: [
          ['The hall up on the terrace is Metal type.', 'Fire, Terra and Fighting moves dent them best.'],
        ],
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
  T.folk(
    'beaconholm',
    'smith',
    'Smith Ketil',
    react(
      {
        lines: [
          [
            'The hall next door is Metal type. Tough as anvils.',
            'Fire, Terra and Fighting moves dent them best.',
          ],
        ],
      },
      {
        flag: CREST.anvil,
        emote: '!',
        lines: [['Torvald’s Anvil Crest! I forged that one.', 'Wear it well.']],
      },
    ),
  ),
  T.folk(
    'beaconholm',
    'miner-wife',
    'Miner’s wife Solbjorg',
    react(
      {
        lines: [
          [
            'My husband works the copper mine. Double shifts now.',
            'So do the Kindrels. They come home grey.',
          ],
        ],
      },
      {
        flag: MINE_FOUND,
        emote: '!',
        lines: [
          ['They’ve stopped the double shifts. He’s home for supper.', 'The Kindrels sleep in the warm now.'],
        ],
      },
    ),
  ),
  T.folk(
    'beaconholm',
    'leaflet-reader',
    'Leaflet reader Viggo',
    react(
      {
        lines: [
          ['“Ask your Kindrels.” That’s all the Front’s leaflet says.', 'I did. Mine just wanted lunch.'],
        ],
      },
      {
        flag: HALE_BEATEN,
        lines: [['You heard Hale out, then beat her.', 'I kept her leaflet. It still makes me think.']],
      },
    ),
  ),
  T.folk(
    'beaconholm',
    'fog-watcher',
    'Fog watcher Elsa',
    react(
      {
        lines: [
          ['The lighthouse is just up there. Keeper Morrow is by the door.'],
          ['Ask her what happened. She’ll tell it straight.'],
        ],
      },
      {
        flag: BEACON_SEEN,
        lines: [['Morrow told you, then. The lamp Kindrels are gone.', 'Fog rolls in every night now.']],
      },
      { flag: STORY_DONE, lines: [['The lamp burns oil now. Not as bright. Bright enough.']] },
    ),
  ),
  T.folk('beaconholm', 'shed-hand', 'Shed hand Ronja', [
    ['The sea caves stair is right by the sheds here.', 'Take a lantern. The keeper keeps spares.'],
  ]),
  T.folk('beaconholm', 'net-hauler', 'Net hauler Odd', [
    ['The kelp beds south of here are thick with Water Kindrels.'],
    ['A skiff takes you over. A Tide Lung takes you under.'],
  ]),

  // ---- Steamholt: the spa town and the fire hall.
  // The mending house (red roof, west of the Great Steam) and the store (blue roof, east), track WD-fjord.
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
  T.folk(
    'steamholt',
    'bather',
    'Bather Einar',
    react(
      {
        lines: [
          ['The hall here is Fire type. Hot temper, warm welcome.'],
          ['Water and Rock moves cool them off.'],
        ],
      },
      {
        flag: CREST.ember,
        emote: '♪',
        lines: [['Ottilie lost? Then she owes you a bath.', 'Last hall is Northsound, past the black sand.']],
      },
    ),
  ),
  T.folk('steamholt', 'spa-cook', 'Spa cook Ingeborg', [
    ['I boil eggs in the hot spring. Six minutes exactly.', 'Want one? No? More for me.'],
  ]),
  T.folk(
    'steamholt',
    'vent-tender',
    'Vent tender Rune',
    react(
      { lines: [['West is the vent fields. Fire Kindrels nest by the steam grates.']] },
      {
        flag: MINE_FOUND,
        lines: [['The mine Kindrels come here to soak now.', 'Tallow pays for it. About time.']],
      },
    ),
  ),
  T.folk(
    'steamholt',
    'resting-miner',
    'Miner Tormod',
    react(
      {
        lines: [
          ['Shift keeper said come up for a soak.', 'My Kindrel fell asleep before I got my boots off.'],
        ],
      },
      {
        flag: MINE_FOUND,
        lines: [['No more double shifts. I still come for the soak.', 'Habit. Good habit.']],
      },
    ),
  ),
  T.folk('steamholt', 'towel-runner', 'Towel runner Lone', [
    ['Take the sand treads by the spa. You’ll need them on the black dunes.'],
  ]),
  T.folk('steamholt', 'dune-walker', 'Dune walker Gorm', [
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
          ['Rest before the hall and before the arena.', 'It’s free, and the plaza is only a short walk.'],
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
  T.folk(
    'northsound',
    'arena-fan',
    'Arena fan Malin',
    react(
      {
        lines: [
          ['The championship opens once the isles are calm.', 'Nobody cheers with the lighthouse dark.'],
        ],
      },
      {
        flag: CREST.pairs,
        lines: [['Six crests! You’re on my list of favourites.', 'Now we just need the lamp lit.']],
      },
      {
        flag: STORY_DONE,
        emote: '!',
        lines: [
          [
            'The arena is open! Sixty-four trainers, one bracket.',
            'Walk through the gate when you’re ready.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'northsound',
    'ferry-pilot',
    'Ferry pilot Halfdan',
    react(
      { lines: [['The hall here fights in pairs. Two on two.', 'Pick two Kindrels that cover each other.']] },
      {
        flag: CREST.pairs,
        emote: '!',
        lines: [['You beat the pairs hall! Six crests.', 'The arena gate is in the yard.']],
      },
    ),
  ),
  T.folk('northsound', 'herring-seller', 'Herring seller Bodil', [
    ['Herring! Fresh herring! Good luck herring!', 'It’s the same herring. Luck is extra.'],
  ]),
  T.folk(
    'northsound',
    'council-watcher',
    'Council watcher Ebbe',
    react(
      { lines: [['Beat the bracket and you face the High Council.', 'Then the champion. Rest up first.']] },
      { flag: CREST.ember, lines: [['Five crests? One more, here, and you can enter.']] },
      { flag: CREST.pairs, lines: [['Six crests. Rest, then the bracket.', 'The Council won’t go easy.']] },
    ),
  ),
  T.folk(
    'northsound',
    'bracket-keeper',
    'Bracket keeper Asta',
    react(
      { lines: [['I chalk up the results. I’ve got a space for your name.']] },
      { flag: CREST.squall, lines: [['One crest, chalked up. Five to go.']] },
      { flag: CREST.anvil, lines: [['Four crests on the board. People are noticing.']] },
      { flag: CREST.pairs, emote: '♪', lines: [['Six crests! Your name goes up in big letters.']] },
    ),
  ),
  T.folk('northsound', 'net-weaver', 'Net weaver Tyra', [
    ['Head of the fjord, this is. The water ends here.', 'Everything else starts.'],
  ]),
];

// ---- NPC-REGION: living NPCs (track NPC-REGION fjord) -----------------------------------------
// Gifts, the doubles tutor, the side quest and its people. Every NPC here has this one script
// (one trigger per NPC); none of them wanders, so the player always finds them.

/** Maren's errand: a word for her son on Heather Moor (a talk find, so no item to lose). */
export const FJORD_SON_QUEST = sideQuest('fjord', {
  id: 'word-for-eirik',
  title: 'A word for Eirik',
  giver: { area: 'harrowhaven', npc: 'old-maren', speaker: 'Old Maren' },
  ask: [
    ['No ferry, no post. My boy Eirik herds sheep on Heather Moor.'],
    ['Could you tell him to walk home for supper?', 'He won’t wait for a boat that never comes.'],
  ],
  reminder: [['Did you find Eirik? He’s on Heather Moor, with the sheep.']],
  find: {
    kind: 'talk',
    area: 'heather-moor',
    npc: 'shepherd-eirik',
    speaker: 'Shepherd Eirik',
    lines: [['Mum sent you? Supper? I’m coming!', 'Tell her I’ll bring the sheep the long way.']],
    otherwise: react(
      {
        lines: [['The sheep don’t mind the dark lighthouse.', 'I do. Mum’s alone in Harrowhaven.']],
      },
      {
        flag: 'fjord-quest-word-for-eirik-done',
        lines: [['Mum’s fish stew! I’ll walk back every week now.']],
      },
    ),
    label: 'Find Maren’s son Eirik on Heather Moor.',
  },
  returnLabel: 'Tell Maren in Harrowhaven that Eirik is coming home.',
  thanks: [['He’s coming? Oh, bless you.', 'Take this. His father wore it at sea.']],
  reward: { item: 'sight-lens' },
  after: [['Eirik ate three bowls. Three!', 'That lens helps a Kindrel aim true.']],
});

export const FJORD_QUESTS = [FJORD_SON_QUEST.quest, ...FJORD_TOWNLIFE_QUESTS];
export const FJORD_QUEST_FOLK: readonly TownTrigger[] = [
  ...FJORD_SON_QUEST.triggers,
  ...FJORD_TOWNLIFE_QUEST_FOLK,
];

export const FJORD_NPC_LIFE: readonly TownTrigger[] = [
  // ---- Gullwick, the first town: two gifts and the doubles tutor.
  T.gift('gullwick', 'gran-hilde', 'Gran Hilde', {
    before: [
      ['A new trainer! Every new face gets orbs from me.', 'My late husband made them. Well, bought them.'],
    ],
    item: 'field-orb',
    qty: 5,
    after: [['Wear a wild Kindrel down first, then throw.', 'A tired one stays in the orb.']],
  }),
  T.gift('gullwick', 'nurse-dagny', 'Nurse Dagny', {
    before: [['Off to Harrow Strand? Not without salves.']],
    item: 'mending-salve',
    qty: 3,
    after: [['A salve heals on the road.', 'The mender heals for free, so use both.']],
  }),
  T.folk('gullwick', 'coach-ingrid', 'Coach Ingrid', [
    ['I coach pairs battles. Two Kindrels each, side by side.', 'The Northsound hall fights only like that.'],
    ['Each turn, pick a move for both of yours.', 'Then pick which foe each one aims at.'],
    ['Some moves hit both foes at once.', 'Some help your partner instead.'],
    ['Two moves can chain into a combo.', 'A support move first, then the attack. Try it out.'],
    ['Pick a pair that cover each other’s weak spots.', 'That’s the whole secret.'],
  ]),

  // ---- Harrowhaven: a battle item, and a gift for the first crest.
  T.gift('harrowhaven', 'dockhand-pell', 'Dockhand Pell', {
    before: [['Going into the hall? Take these draughts.', 'They give a Kindrel back its stamina.']],
    item: 'stamina-draught',
    qty: 2,
    after: [['Use a draught in battle when a Kindrel runs dry.', 'Big moves cost stamina.']],
  }),
  T.gift('harrowhaven', 'skipper-dorte', 'Skipper Dorte', {
    before: react(
      {
        lines: [['Win the Squall Crest and come see me.', 'I’ve a prize for anyone who beats Sigrun.']],
      },
      {
        flag: CREST.squall,
        emote: '!',
        lines: [['The Squall Crest! I lost to her three times.', 'Here. You earned these.']],
      },
    ),
    item: 'keen-orb',
    qty: 3,
    after: [['Keen orbs catch better than field orbs.', 'Save them for a Kindrel you really want.']],
    when: CREST.squall,
  }),

  // ---- Pinecrest
  T.gift('pinecrest', 'wise-sigga', 'Wise woman Sigga', {
    before: [['The ghost hall leaves Kindrels dizzy and sleepy.', 'Take my tonics.']],
    item: 'remedy-tonic',
    qty: 2,
    after: [['A remedy tonic heals half and clears a status.']],
  }),

  // ---- Beaconholm
  T.gift('beaconholm', 'oil-seller-gerd', 'Oil seller Gerd', {
    before: [['No oil left to sell. But I have these.', 'Sparks, for the dark caves.']],
    item: 'rekindle-spark',
    qty: 2,
    after: [['A spark wakes a fainted Kindrel.', 'Handy far below, with no mender.']],
  }),

  // ---- Steamholt
  T.gift('steamholt', 'old-torun', 'Old Torun', {
    before: [['You look tired. Your team looks worse.', 'Here, deep salves. Spa strength.']],
    item: 'deep-salve',
    qty: 2,
    after: [['Deep salves heal a lot. Keep them for the hall.']],
  }),

  // ---- Northsound
  T.gift('northsound', 'cheer-sol', 'Cheer captain Sol', {
    before: [['Every champion needs a fan. I’m yours!', 'And fans bring gifts.']],
    item: 'whole-tonic',
    after: [['A whole tonic heals everything.', 'Save it for the last fight.']],
  }),
];
