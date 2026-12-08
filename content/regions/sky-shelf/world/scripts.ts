/**
 * Sky Shelf script hooks (world-regions draft §3.8): named and empty. The story bible (T12b)
 * and its tracks fill them; this track writes no dialogue. Each hook has the shape of the
 * script engine's trigger (`TriggerDef`), so a later track fills `script` in place and gives
 * the list to the engine. Nothing runs them yet.
 *
 *  - town arrival: one `enterArea` hook per town;
 *  - the Ascendancy laboratories: the Lattice Works door, and the lab core inside;
 *  - the clue site: the marker stone beside the gravity falls;
 *  - the championship venue: the gate of Halo Spire.
 */
import type { EventCmd } from '../../../../src/contracts/story';
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import { STORE_REGULAR } from './services';

/** The hall trials' guides (track LEADERS-sky-shelf), collected with the region's other triggers. */
export { SKY_SHELF_HALL_TRIALS } from './hall-trials';

interface HookBase {
  id: string;
  region: 'sky-shelf';
  /** What the hook is for, in the story tracks' words. */
  purpose: string;
  script: readonly EventCmd[];
}
export type SkyShelfHook = HookBase &
  ({ on: 'enterArea'; areaId: string } | { on: 'interact'; areaId: string; target: string });

const hook = (h: SkyShelfHook): SkyShelfHook => h;

export const SKY_SHELF_HOOKS: readonly SkyShelfHook[] = [
  hook({
    id: 'arrive-anchorrest',
    on: 'enterArea',
    areaId: 'anchorrest',
    region: 'sky-shelf',
    purpose: 'town arrival; first entry to the region',
    script: [],
  }),
  hook({
    id: 'arrive-driftmere',
    on: 'enterArea',
    areaId: 'driftmere',
    region: 'sky-shelf',
    purpose: 'town arrival',
    script: [],
  }),
  hook({
    id: 'arrive-lattice',
    on: 'enterArea',
    areaId: 'lattice',
    region: 'sky-shelf',
    purpose: 'town arrival; the town beside the laboratories',
    script: [],
  }),
  hook({
    id: 'arrive-undershore',
    on: 'enterArea',
    areaId: 'undershore',
    region: 'sky-shelf',
    purpose: 'town arrival',
    script: [],
  }),
  hook({
    id: 'arrive-halo-spire',
    on: 'enterArea',
    areaId: 'halo-spire',
    region: 'sky-shelf',
    purpose: 'town arrival; the venue',
    script: [],
  }),
  hook({
    id: 'lab-entry',
    on: 'enterArea',
    areaId: 'lattice-works',
    region: 'sky-shelf',
    purpose: 'faction location: the forced-evolution laboratory (entry beat)',
    script: [],
  }),
  hook({
    id: 'lab-core',
    on: 'interact',
    areaId: 'lattice-works',
    target: 'lab-core',
    region: 'sky-shelf',
    purpose: 'faction location: the laboratory core (reveal beat)',
    script: [],
  }),
  hook({
    id: 'clue-site',
    on: 'interact',
    areaId: 'gravity-falls',
    target: 'clue-stone',
    region: 'sky-shelf',
    purpose: 'the story clue site by the gravity waterfall',
    script: [],
  }),
  hook({
    id: 'championship-venue',
    on: 'interact',
    areaId: 'halo-spire',
    target: 'venue-gate',
    region: 'sky-shelf',
    purpose: 'the championship venue gate',
    script: [],
  }),
];

const T = townsfolkFor('sky-shelf');
/**
 * Story flags the lines react to (`SKY` in `../story/spine.ts`), written out so the world folder
 * does not import the story folder. A line shown before its flag tells nothing the player has
 * not yet heard: the mines, the forced changes and the crates stay behind their flags.
 */
const ARRIVED = 'sky-shelf-arrived';
const ACADEMY_MET = 'sky-shelf-academy-met';
const LATTICE_MET = 'sky-shelf-lattice-met';
const CORE_SEEN = 'sky-shelf-lab-core-seen';
const MARKER_READ = 'sky-shelf-marker-read';
const RIGS_STOPPED = 'sky-shelf-rigs-stopped';
const STORY_DONE = 'sky-shelf-story-done';
/** The region's crests (track NPC-REGION), in story order: the flag a won hall sets. */
const CREST_STARSTONE = hallWon('starstone-hall');
const CREST_UPDRAFT = hallWon('updraft-hall');
const CREST_MINDFORGE = hallWon('mindforge-hall');
const CREST_TWINSTEP = hallWon('twinstep-hall');
const CREST_WYRMREST = hallWon('wyrmrest-hall');

/**
 * Town services, townsfolk and route travellers (track ENTRY-sky-shelf): a healer and a shop in
 * every town, at least six people with lines in each, and a few travellers with tips on the
 * routes. Since track WD-sky-shelf the healer and the clerk work indoors, in each town's mending
 * house and store, with two people giving tips in each. Boxes are short (two lines at most) and
 * each tip says where to go or what to bring. Track NPC-REGION gave every person a name of their
 * own and made many of them react to the story and the crests.
 */
export const SKY_SHELF_TOWNSFOLK: readonly TownTrigger[] = [
  // Tethergreen: the gate village.
  ...T.mendingHouse('tethergreen', {
    greeting: ['Fresh through the arch? Let me look at your Kindrels.'],
    farewell: ['All rested. Anchorrest, just east, has a mending house too.'],
    folk: [
      {
        speaker: 'Walker Ansa',
        lines: [['Every town up here has a mending house and a store.', 'Rest is free. Use it often.']],
      },
      {
        speaker: 'Old Tib',
        lines: react(
          {
            lines: [
              ['Wild Kindrels live in the tall meadow on Meadow Steps,', 'east past Anchorrest.'],
              ['This village has no wild ground at all. Safe for a first walk.'],
            ],
          },
          {
            flag: CREST_STARSTONE,
            lines: [['A crest from Orla already? My knees knock just hearing it.']],
          },
        ),
      },
    ],
  }),
  ...T.store('tethergreen', {
    lines: [['Orbs, salves and charms. Stock up before the meadow.']],
    folk: [
      {
        speaker: 'Shopper Rolf',
        lines: [['Wear a wild Kindrel down before you throw an orb.', 'A tired one is far easier to catch.']],
      },
    ],
  }),
  T.folk('tethergreen-store', STORE_REGULAR, 'Regular Dina', [
    ['A few salves in the bag save a long walk back.', 'Rest here is free, though. Use it.'],
  ]),
  T.folk('tethergreen', 'gate-warden', 'Warden Bryn', {
    flag: ARRIVED,
    before: [
      ['Chief Corrigan waits in Anchorrest. Follow the path east.'],
      [
        'Rest at the mending house first if your Kindrels are tired.',
        'It’s the red roof, a few steps east of the arch.',
      ],
    ],
    after: [
      ['The chief says you ask good questions. Keep asking.'],
      ['The arch home opens again once your work up here is done.'],
    ],
  }),
  T.folk('tethergreen', 'kite-kid', 'Kite kid Lio', [
    ['I fly my kite off the edge every day. The string gets shorter.'],
    ['Gran says it’s the island sinking, not the string.'],
  ]),
  T.folk('tethergreen', 'meadow-forager', 'Forager Wynn', [
    ['Want to catch Kindrels? Go east through Anchorrest to Meadow Steps.'],
    ['The tall meadow on both sides of the path is full of them.', 'Bug and Grass types, mostly.'],
  ]),
  T.folk(
    'tethergreen',
    'hall-student',
    'Challenger Bo',
    react(
      {
        lines: [
          ['Starstone Hall is in Anchorrest. Orla Venn trains Astra types.'],
          ['Metal, Dark and Fighting moves hit them hard.', 'Metal types take their hits well, too.'],
        ],
      },
      {
        flag: CREST_STARSTONE,
        emote: '!',
        lines: [['You beat Orla? I’ve lost to her three times!', 'Teach me. No, wait. I’ll train first.']],
      },
      {
        flag: CREST_UPDRAFT,
        lines: [['Two crests now? I’m still stuck on one. Good for you, though.']],
      },
    ),
  ),
  T.folk(
    'tethergreen',
    'tether-elder',
    'Elder Maud',
    react(
      {
        lines: [
          ['This stone held the first island down, three hundred years ago.'],
          ['Now the islands sink a little more each month. Nobody knows why.'],
        ],
      },
      {
        flag: MARKER_READ,
        lines: [['Mines under the islands? So that is why the stone groans.', 'Stop them, child.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [
          ['The island held all night. First time in four years.'],
          ['I sat by the stone and listened. It sounded steady.'],
        ],
      },
    ),
  ),
  T.folk(
    'tethergreen',
    'lift-lineman',
    'Lineman Ozzy',
    react(
      {
        lines: [
          ['Gondolas join the islands, and wind lifts drop to the low ones.', 'All free to ride.'],
          ['Strangers in grey coats run the lift engines this season.', 'I don’t like it.'],
        ],
      },
      {
        flag: RIGS_STOPPED,
        lines: [['Word is the ore rigs under Undershore stopped. Good riddance.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The Wardens have the engines back. I oil them myself again.']],
      },
    ),
  ),
  T.folk('tethergreen', 'post-courier', 'Courier Sel', [
    ['I run letters to Anchorrest every morning. East, through the gap.'],
    ['Its mending house is on the west side. Handy for a tired courier.'],
  ]),

  // Anchorrest: the Wardens' town, Starstone Hall.
  ...T.mendingHouse('anchorrest', {
    greeting: ['Starstone Hall is hard on Kindrels. Let me see yours.'],
    farewell: ['Rested. Orla’s hall is just up the steps.'],
    folk: [
      {
        speaker: 'Climber Kat',
        lines: react(
          {
            lines: [
              ['I came straight here from Starstone Hall. Lost again.', 'Next time I bring a Metal type.'],
            ],
          },
          {
            flag: CREST_STARSTONE,
            emote: '!',
            lines: [['You won? Against Orla? Show me the crest!']],
          },
        ),
      },
      {
        speaker: 'Auntie Ree',
        lines: [
          ['Lose a battle out on the Steps and you wake up here.', 'Come in once and the house knows you.'],
        ],
      },
    ],
  }),
  ...T.store('anchorrest', {
    lines: {
      flag: STORY_DONE,
      before: [['Orbs, salves and charms. The Wardens buy salve by the crate.']],
      after: [['Orbs, salves and charms. The Wardens buy less salve now.', 'A good sign.']],
    },
    folk: [
      {
        speaker: 'Shopper Jem',
        lines: [['Meadow Steps is a long walk to the gondola.', 'Two or three salves see you across.']],
      },
    ],
  }),
  T.folk('anchorrest-store', STORE_REGULAR, 'Warden Tove', [
    ['We Wardens never leave town without salves.', 'The wind lifts don’t wait for anyone.'],
  ]),
  T.folk(
    'anchorrest',
    'arrival-warden',
    'Warden Ostin',
    react(
      { lines: [['Chief Corrigan is about somewhere. He’ll find you.']] },
      {
        flag: ARRIVED,
        lines: [
          ['Driftmere is next. The gondola is at the east end of Meadow Steps.'],
          ['Beat Starstone Hall first if you can. Orla likes a challenger.'],
        ],
      },
      {
        flag: CREST_STARSTONE,
        emote: '!',
        lines: [
          ['The Starstone crest! The whole watch is talking about it.', 'Driftmere next. Updraft Hall.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [['The islands hold. The Wardens owe you a meal. Several.']],
      },
    ),
  ),
  T.folk('anchorrest', 'meadow-forager', 'Forager Ula', [
    ['Meadow Steps is through the east gap.'],
    ['Walk through the tall meadow and wild Kindrels come out to meet you.'],
  ]),
  T.folk(
    'anchorrest',
    'hall-student',
    'Challenger Nils',
    react(
      {
        lines: [
          ['Orla Venn’s hall. Astra types, and they hit hard.'],
          ['I lost twice. Next time I bring a Metal type.', 'They shrug off astra hits.'],
        ],
      },
      {
        flag: CREST_STARSTONE,
        emote: '!',
        lines: [['You did it! What did you lead with? Tell me everything.']],
      },
    ),
  ),
  T.folk(
    'anchorrest',
    'stonemason',
    'Mason Grete',
    react(
      {
        lines: [
          ['I reset these steps every spring. This year they dropped twice.'],
          ['The chief keeps a marker stone somewhere. He checks it a lot.'],
        ],
      },
      {
        flag: MARKER_READ,
        lines: [['So it was the mines. I knew stone doesn’t sink on its own.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The steps stayed put this month. I set my trowel down at last.']],
      },
    ),
  ),
  T.folk('anchorrest', 'kite-flyer', 'Kite flyer Ash', [
    ['Best wind on the Shelf is right here, off the south rim.'],
    ['Don’t lean too far. It’s a long way down to the clouds.'],
  ]),
  T.folk(
    'anchorrest',
    'gondola-rigger',
    'Rigger Bex',
    react(
      {
        lines: [
          ['The Meadow gondola runs to Driftmere, from the far east of the Steps.'],
          ['Driftmere has the second hall. Air types: bring Electric, Rock or Ice.'],
        ],
      },
      {
        flag: CREST_UPDRAFT,
        lines: [['Ilka’s crest too? The gondola crew owes me a coin. I bet on you.']],
      },
    ),
  ),
  T.folk('anchorrest', 'orchard-gardener', 'Gardener Lenna', [
    ['Island soil is thin. We grow what the wind lets us.'],
    ['My Kindrels pull the weeds. I pull my Kindrels out of the weeds.'],
  ]),

  // Driftmere: Updraft Hall, the gondola platform.
  ...T.mendingHouse('driftmere', {
    greeting: ['Gondola wobbles? It passes. Your Kindrels first.'],
    farewell: ['Rested. Mind the wind on the hall steps.'],
    folk: [
      {
        speaker: 'Traveller Ines',
        lines: react(
          {
            lines: [['Updraft Hall’s Air types are quick.', 'Electric, Rock or Ice moves bring them down.']],
          },
          {
            flag: CREST_UPDRAFT,
            lines: [['Ilka’s crest? I watched from the stairs. You never wobbled.']],
          },
        ),
      },
      {
        speaker: 'Night owl Cas',
        lines: [['Orchard Rise wakes up after dark.', 'Ghost and Dark types come out of the deep wood.']],
      },
    ],
  }),
  ...T.store('driftmere', {
    lines: [['Orbs, salves and charms, carried over on the gondola.']],
    folk: [
      {
        speaker: 'Shopper Mira',
        lines: [
          ['The cliff in Orchard Rise needs a grapple line.', 'The rigger by the hall gives them out free.'],
        ],
      },
    ],
  }),
  T.folk('driftmere-store', STORE_REGULAR, 'Orchard hand Jo', [
    ['I pick apples in Orchard Rise. Bugs everywhere.', 'Bring salves; the grove is a long one.'],
  ]),
  T.folk(
    'driftmere',
    'arrival-warden',
    'Warden Haldis',
    react(
      {
        lines: [['The academy recruits on the platform. Hear them out, then decide.']],
      },
      {
        flag: ACADEMY_MET,
        lines: [
          ['Lattice is past Orchard Rise, up the cliff wall.'],
          ['Take a grapple line from the rigger’s rack to climb it.'],
        ],
      },
      {
        flag: CREST_UPDRAFT,
        emote: '!',
        lines: [['Two crests! Lattice next. Mindforge Hall is a thinking hall.']],
      },
    ),
  ),
  T.folk('driftmere', 'rigger', 'Rigger Tomas', [
    ['Take a grapple line from the rack beside me.'],
    ['It gets you up the cliff wall in Orchard Rise. Lattice is past it.'],
  ]),
  T.folk('driftmere', 'orchard-forager', 'Forager Edda', [
    ['Orchard Rise is east. The groves are full of Bug and Grass types.'],
    ['After dark the deep wood wakes. Ghost and Dark types come out.'],
  ]),
  T.folk(
    'driftmere',
    'updraft-glider',
    'Glider Rook',
    react(
      {
        lines: [
          ['Updraft Hall is Ilka Sorrel’s. Quick Air types.'],
          ['Electric, Rock and Ice moves bring them down.'],
        ],
      },
      {
        flag: CREST_UPDRAFT,
        emote: '!',
        lines: [['You rode the updraft and won! Ilka grinned. She never grins.']],
      },
    ),
  ),
  T.folk('driftmere', 'gondola-pilot', 'Pilot Wim', [
    ['The gondola back to Meadow Steps leaves from this platform.'],
    ['Never lost a passenger. Lost a hat or two.'],
  ]),
  T.folk('driftmere', 'grove-gardener', 'Gardener Sol', [
    ['Driftmere grows the Shelf’s apples. The groves love the updraft mist.'],
  ]),
  T.folk(
    'driftmere',
    'island-student',
    'Student Ari',
    react(
      {
        lines: [
          ['The academy gave me a scholarship. My family could never pay.'],
          ['They say my Kindrel will be strong in a week. I can’t wait.'],
        ],
      },
      {
        flag: LATTICE_MET,
        lines: [
          ['I heard about the Kindrels in Lattice. The ones who stand still.'],
          ['I’m keeping my Kindrel as it is. Strong or not.'],
        ],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['My Kindrel evolved last night. On its own, when it was ready.', 'It still knows me.']],
      },
    ),
  ),

  // Lattice: Mindforge Hall, the Lattice Works.
  ...T.mendingHouse('lattice', {
    greeting: ['Cold out there. Let me warm your Kindrels up.'],
    farewell: ['Rested. The hall is up the steps, the Works to the east.'],
    folk: [
      {
        speaker: 'Smith Brann',
        lines: [
          [
            'Mindforge Hall mixes Psychic and Metal types.',
            'Fire and Terra for the metal, Dark for the psychic.',
          ],
        ],
      },
      {
        speaker: 'Lamp girl Tessa',
        lines: [
          ['Going under the island? Take a glow lantern.', 'The engineer by the west road hands them out.'],
        ],
      },
    ],
  }),
  ...T.store('lattice', {
    lines: [['Orbs, salves and charms. Half my stock goes to the labs.']],
    folk: [
      {
        speaker: 'Shopper Vel',
        lines: [['Frostcap Reach is a cold walk west.', 'Rest here first, then stock salves for the snow.']],
      },
    ],
  }),
  T.folk(
    'lattice-store',
    STORE_REGULAR,
    'Lab runner Kit',
    react(
      {
        lines: [['The labs buy salve by the box. Don’t let them clear the shelf.', 'Get yours early.']],
      },
      {
        flag: CORE_SEEN,
        lines: [['The labs stopped ordering. I wonder what they needed all that salve for.']],
      },
    ),
  ),
  T.folk(
    'lattice',
    'arrival-warden',
    'Warden Sigrun',
    react(
      {
        lines: [['The Works are behind the big east door. They don’t take visitors.']],
      },
      {
        flag: CORE_SEEN,
        lines: [
          ['The Wardens’ marker stone is by the gravity falls.'],
          ['Go back west to Frostcap Reach and take the north rim down.'],
        ],
      },
      {
        flag: CREST_MINDFORGE,
        emote: '!',
        lines: [['Aldo’s crest! He’ll talk about that battle for a year.']],
      },
    ),
  ),
  T.folk('lattice', 'engineer', 'Engineer Pao', [
    ['Take a glow lantern from the crate beside me.'],
    ['The hollow core is dark. You’ll want light down there.'],
  ]),
  T.folk(
    'lattice',
    'cable-lineman',
    'Lineman Joss',
    react(
      {
        lines: [
          ['Half the town hauls stone for the labs now. Good pay.'],
          ['Nobody asks what the stone is for.'],
        ],
      },
      {
        flag: LATTICE_MET,
        lines: [
          ['Ida’s Pip came back from the labs too big and too quiet.'],
          ['We haul the stone that does that. I can’t stop thinking about it.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [['I haul timber now. Lighter on the back, and on the heart.']],
      },
    ),
  ),
  T.folk('lattice', 'snow-skier', 'Skier Fia', [
    ['Frostcap Reach is west. Ice and Water types in the snow.'],
    ['When stars fall, rare ones turn up on the ice field.'],
  ]),
  T.folk(
    'lattice',
    'works-porter',
    'Crate porter Ned',
    react(
      {
        lines: [
          ['I carry crates into the Works. Heavy ones.'],
          ['What comes out goes by air. Not my job to ask.'],
        ],
      },
      {
        flag: CORE_SEEN,
        emote: '…',
        lines: [['You saw inside? Don’t tell me. I carried those crates.']],
      },
      {
        flag: STORY_DONE,
        lines: [['No more crates. The Works are quiet. I’m glad.']],
      },
    ),
  ),
  T.folk(
    'lattice',
    'ore-digger',
    'Digger Mott',
    react(
      {
        lines: [
          ['Mindforge Hall trains Psychic and Metal types.'],
          ['Fire and Terra for the metal ones. Dark for the psychic ones.'],
        ],
      },
      {
        flag: CREST_MINDFORGE,
        lines: [['Aldo lost? I dug ore for his hall floor. Proud of that floor.']],
      },
    ),
  ),
  T.folk(
    'lattice',
    'lattice-kid',
    'Lattice kid Bea',
    react(
      {
        lines: [
          ['I want to be a hall master one day. A real one.'],
          ['Real means you train. No dials. No shortcuts.'],
        ],
      },
      {
        flag: CREST_MINDFORGE,
        emote: '!',
        lines: [['You beat Aldo the real way! I knew it could be done.']],
      },
    ),
  ),

  // Undershore: Twinstep Hall, the docks, the root door.
  ...T.mendingHouse('undershore', {
    greeting: ['Salt air and tired Kindrels. Let me help.'],
    farewell: ['Rested. The tide is kind today.'],
    folk: [
      {
        speaker: 'Sailor Gale',
        lines: react(
          {
            lines: [['Twinstep Hall fights two on two.', 'Bring a pair that cover each other’s weak spots.']],
          },
          {
            flag: CREST_TWINSTEP,
            lines: [['Marit’s crest! Both halves. You’ve a good pair there.']],
          },
        ),
      },
      {
        speaker: 'Old salt Morwen',
        lines: [['The root door goes under the island, and it’s dark.', 'Rest here before you go down.']],
      },
    ],
  }),
  ...T.store('undershore', {
    lines: [['Orbs, salves and charms. Dry ones, if you’re lucky.']],
    folk: [
      {
        speaker: 'Shopper Yann',
        lines: [['The dockmaster lends reed skiffs.', 'With one you can reach the wind lift islet.']],
      },
    ],
  }),
  T.folk('undershore-store', STORE_REGULAR, 'Fisher Lyle', [
    ['The beach hides Water and Bug types in the shingle.', 'Walk slowly and keep an orb ready.'],
  ]),
  T.folk(
    'undershore',
    'arrival-warden',
    'Warden Isak',
    react(
      {
        lines: [['The root door is east, by the engine house.', 'The ore carts come out there.']],
      },
      {
        flag: RIGS_STOPPED,
        lines: [
          ['Halo Spire is past the Shattered Isle, across the water.'],
          ['Get a reed skiff from the dockmaster, then take the wind lift.'],
        ],
      },
      {
        flag: CREST_WYRMREST,
        emote: '!',
        lines: [['Five crests. The spire is waiting for you. Go well.']],
      },
    ),
  ),
  T.folk('undershore', 'dockmaster', 'Dockmaster Hew', [
    ['Take a reed skiff from the rack beside me.'],
    ['It gets you out to the wind lift islet. Mind the swell.'],
  ]),
  T.folk('undershore', 'beachcomber', 'Beachcomber Sunny', [
    ['The shingle hides Water and Bug types. Walk the beach slowly.'],
    ['With a skiff you can find more out on the sea.'],
  ]),
  T.folk(
    'undershore',
    'net-mender',
    'Net mender Agna',
    react(
      {
        lines: [
          ['Twinstep Hall fights in pairs. Two on two, every battle.'],
          ['Bring two Kindrels that help each other.'],
        ],
      },
      {
        flag: CREST_TWINSTEP,
        emote: '!',
        lines: [['Marit beaten! Like two knots pulled tight at once.']],
      },
    ),
  ),
  T.folk('undershore', 'diver', 'Diver Rhys', [
    ['The root door by the engine house leads under the island.'],
    ['It’s dark down there. Bring a lantern.'],
  ]),
  T.folk('undershore', 'harbour-kid', 'Harbour kid Tad', [
    ['I counted the waves today. Four hundred and twelve.'],
    ['Tomorrow I’ll count clouds. They hold still.'],
  ]),
  T.folk(
    'undershore',
    'engine-stoker',
    'Stoker Ulf',
    react(
      {
        lines: [
          ['These lift engines are the Wardens’. Grey coats run them now.'],
          ['Orders from the top, they say. Which top?'],
        ],
      },
      {
        flag: RIGS_STOPPED,
        emote: '!',
        lines: [['The ore rigs went quiet! Now for my engines.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The Wardens have the engines back. I stoke for them again.']],
      },
    ),
  ),

  // Halo Spire: the championship venue.
  ...T.mendingHouse('halo-spire', {
    greeting: ['Before the bracket or after it, rest here.'],
    farewell: ['Rested. Good luck up there.'],
    folk: [
      {
        speaker: 'Fan Delphine',
        lines: react(
          {
            lines: [
              ['Wyrmrest Hall trains Dragon types.', 'Ice, Dragon and Light moves are what they fear.'],
            ],
          },
          {
            flag: CREST_WYRMREST,
            lines: [['You beat Wyn Halloran! May I shake your hand? Both hands?']],
          },
        ),
      },
      {
        speaker: 'Helper Jun',
        lines: [
          ['The championship is many battles in a row.', 'Come back here between rounds. It costs nothing.'],
        ],
      },
    ],
  }),
  ...T.store('halo-spire', {
    lines: [['Orbs, salves and charms. Championship prices, sorry.']],
    folk: [
      {
        speaker: 'Shopper Cato',
        lines: [
          ['Buy salves before the bracket, not during it.', 'Once it starts, you won’t want to walk back.'],
        ],
      },
    ],
  }),
  T.folk('halo-spire-store', STORE_REGULAR, 'Challenger Vee', [
    ['I made it to round two last year.', 'This year I carry twice the salves.'],
  ]),
  T.folk(
    'halo-spire',
    'arrival-warden',
    'Warden Runa',
    react(
      {
        lines: [['Dr Strand is at the spire. The Wardens are right behind you.']],
      },
      {
        flag: CREST_WYRMREST,
        emote: '!',
        lines: [['All five crests. The bracket will be talking about you.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The championship gate is at the spire door. Talk to it when ready.'],
          ['Rest first. Sixty-four trainers is a lot of battles.'],
        ],
      },
    ),
  ),
  T.folk(
    'halo-spire',
    'spire-scholar',
    'Scholar Iven',
    react(
      {
        lines: [
          ['The academy paid for my books. I owe Dr Strand a lot.'],
          ['I just wish I knew what the scholarships cost.'],
        ],
      },
      {
        flag: CORE_SEEN,
        lines: [['People say odd things about the Works. I don’t want to believe them.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The mines are closing. Dr Strand told us himself.'],
          ['I’m staying on to study. The slow way.'],
        ],
      },
    ),
  ),
  T.folk('halo-spire', 'snow-sweeper', 'Sweeper Moll', [
    ['I sweep the plaza for the championship. The wind undoes it.'],
    ['Sixty-four trainers will walk on this. It has to shine.'],
  ]),
  T.folk('halo-spire', 'wind-reader', 'Wind reader Oro', [
    ['Wyrmrest Hall on the Shattered Isle trains Dragon types.'],
    ['Ice, Dragon and Light moves are what they fear.'],
  ]),
  T.folk(
    'halo-spire',
    'old-veteran',
    'Veteran Hask',
    react(
      {
        lines: [
          ['I battled here forty years ago. Lost in the first round.'],
          ['The High Council waits at the top of the bracket. Go well rested.'],
        ],
      },
      {
        flag: CREST_WYRMREST,
        lines: [['Five crests. More than I ever had. Make the old man proud.']],
      },
    ),
  ),
  T.folk('halo-spire', 'lift-lineman', 'Lineman Peri', [
    ['The wind lift back to the Shattered Isle is south of the plaza.'],
    ['It never stops. Even in a storm.'],
  ]),

  // Travellers on the routes.
  T.folk('meadow-steps', 'meadow-hiker', 'Hiker Saul', [
    ['Walk through the tall meadow to meet wild Kindrels.'],
    ['The gondola east goes to Driftmere. The lift south, to Kiln Atoll.'],
  ]),
  T.folk('meadow-steps', 'lift-traveller', 'Traveller Ebba', [
    ['This wind lift drops to Kiln Atoll. Hot ground, Fire and Rock types.'],
    ['Water moves work well on both. Rest before you go.'],
  ]),
  T.folk('orchard-rise', 'trail-hiker', 'Hiker Tova', [
    ['The grove is quiet by day. At night the deep wood wakes up.'],
    ['The gondola at the east end goes to Lee Scrub.'],
  ]),
  T.folk('orchard-rise', 'wall-climber', 'Climber Arno', [
    ['This cliff needs a grapple line. The rigger in Driftmere has them.'],
    ['Up top: Frostcap Reach, then Lattice.'],
  ]),
  T.folk('kiln-atoll', 'survey-hiker', 'Surveyor Linde', [
    ['Mind the steam vents. You can’t walk through them.'],
    ['A survey pick lies on this island. It digs the soft spots underground.'],
  ]),
  T.folk('lee-scrub', 'scrub-traveller', 'Traveller Omar', [
    ['Deep sand slows you down. The sand-walker here has treads.'],
    ['Terra types in the scrub. Water and Grass moves work well.'],
  ]),
  T.folk('lee-scrub', 'sand-walker', 'Sand-walker Zed', [
    ['Take a pair of dune treads from the bundle beside me.'],
    ['Deep sand won’t slow you down with them on.'],
  ]),
  T.folk('frostcap-reach', 'frost-hiker', 'Hiker Britt', [
    ['Lattice is east along the ice road.'],
    ['The north rim leads down to the gravity falls.'],
  ]),
  T.folk('gravity-falls', 'falls-hiker', 'Hiker Calla', [
    ['The water here falls up. Nobody can tell me why.'],
    ['Undershore is south, past the pool.'],
  ]),
  T.folk('shattered-isle', 'isle-traveller', 'Traveller Daro', [
    ['Wyrmrest Hall is up the ice road, on the big fragment.'],
    ['The wind lift to Halo Spire is to the east.'],
  ]),
];

// NPC-REGION: living NPCs ------------------------------------------------------------------
// Track NPC-REGION (sky-shelf): gifts, the evolution tutor, the side quest and a few more people
// who react to the crests. Their objects sit in the area files under the same marker.

/**
 * The side quest: the islands sink, and a post keeper's brother measures how fast on Meadow
 * Steps. His readings stopped coming. A talk errand; the reward fits a long road.
 */
export const SINK_POST_QUEST = sideQuest('sky-shelf', {
  id: 'sink-posts',
  title: 'The sink posts',
  giver: {
    area: 'anchorrest',
    npc: 'post-keeper',
    speaker: 'Post keeper Halde',
  },
  ask: [
    ['My brother Tam reads the sink posts on Meadow Steps.', 'They show how far the island drops.'],
    ['His readings stopped coming a week ago.', 'Could you find him? He stands by the gondola.'],
  ],
  reminder: [['Any word from Tam? He’s by the gondola, east on Meadow Steps.']],
  find: {
    kind: 'talk',
    area: 'meadow-steps',
    npc: 'sink-surveyor',
    speaker: 'Surveyor Tam',
    lines: [
      ['Halde sent you? My pencil snapped on day one. Sorry!'],
      ['Tell her the posts dropped a hand’s width this month.', 'She’ll know what that means.'],
    ],
    otherwise: react(
      {
        lines: [['I read the sink posts. They show how far the island drops.', 'Not good news, lately.']],
      },
      {
        flag: MARKER_READ,
        lines: [['Mines, they say. That explains my posts. All of them.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The posts held still all month. First time I’ve smiled up here.']],
      },
    ),
    label: 'Find Tam, the post keeper’s brother, on Meadow Steps.',
  },
  returnLabel: 'Take Tam’s reading back to Halde in Anchorrest.',
  thanks: [
    ['A hand’s width in a month? Worse than I feared.', 'The chief must hear this. Thank you.'],
    ['Take these. The best orbs I own. You’ve earned them.'],
  ],
  reward: { item: 'summit-orb', qty: 3 },
  after: [['Tam is safe, and the chief has the readings. That’s a start.']],
});
export const SKY_SHELF_QUESTS = [SINK_POST_QUEST.quest];

export const SKY_SHELF_NPC_LIFE: readonly TownTrigger[] = [
  ...SINK_POST_QUEST.triggers,

  // Tethergreen (the first town): the evolution tutor and two welcome gifts.
  T.folk(
    'tethergreen',
    'evo-tutor',
    'Tutor Maren',
    react(
      {
        lines: [
          ['I teach young trainers about evolution. Want a quick lesson?'],
          ['Kindrels can evolve: they change shape and grow stronger.', 'It is their next stage of life.'],
          ['They earn evolution points by battling, exploring', 'and simply travelling with you.'],
          ['Points don’t come from levels. A low level Kindrel can evolve,', 'and a high level one may not.'],
          [
            'With enough points, a Kindrel can evolve. You choose when.',
            'Evolving is optional. Some never do.',
          ],
          ['Some Kindrels also need a stone, like a Rime Crystal.', 'The stone is used up when they evolve.'],
        ],
      },
      {
        flag: LATTICE_MET,
        emote: '…',
        lines: [
          ['You’ve seen what the Works do? That is not evolution.'],
          [
            'Real evolution comes from the road you share.',
            'Points, patience, and a stone if one is needed.',
          ],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The Works are closed. Now the Shelf’s Kindrels can grow their own way.'],
          ['Remember: points, a stone if needed, and your choice. Always yours.'],
        ],
      },
    ),
  ),
  T.gift('tethergreen', 'warden-quartermaster', 'Quartermaster Hanne', {
    before: [['New up here? The Wardens give every newcomer a kit.', 'Here, before you head east.']],
    item: 'deep-salve',
    qty: 3,
    after: [['Deep salves heal half a Kindrel’s strength.', 'Use them on the Steps. Rest in town for free.']],
  }),
  T.gift('tethergreen', 'old-catcher', 'Old catcher Gorm', {
    before: [['These hands caught Kindrels on every island.', 'Now they shake. You take my orbs.']],
    item: 'keen-orb',
    qty: 4,
    after: [['Keen orbs hold better than field orbs.', 'Tire the Kindrel first. Then throw.']],
  }),

  // Anchorrest: a gift for the first crest, and the quest giver.
  T.gift('anchorrest', 'warden-armourer', 'Armourer Dace', {
    before: react(
      {
        lines: [['Win Orla’s crest, then come back to me.', 'The Wardens reward a steady hand.']],
      },
      {
        flag: CREST_STARSTONE,
        emote: '!',
        lines: [['There it is, the Starstone crest. Well done.']],
      },
    ),
    item: 'whole-tonic',
    qty: 2,
    after: [['Whole tonics heal a Kindrel all the way.', 'Keep them for the hard halls ahead.']],
    when: CREST_STARSTONE,
  }),

  // Driftmere, Lattice, Undershore and Halo Spire: one gift each.
  T.gift('driftmere', 'apple-seller', 'Apple seller Brisa', {
    before: [['You look like you’ve walked far. No apples left, sorry.', 'Take these instead.']],
    item: 'rekindle-spark',
    qty: 2,
    after: [['Sparks bring a fainted Kindrel back on the road.', 'Better than carrying it home.']],
  }),
  T.gift('lattice', 'stone-reader', 'Stone reader Lisbet', {
    before: react(
      {
        lines: [['I study the stones that help Kindrels evolve.', 'This one came down with the snow.']],
      },
      {
        flag: LATTICE_MET,
        lines: [
          ['The labs force change with stone. I won’t.', 'Use this one only when your Kindrel is ready.'],
        ],
      },
    ),
    item: 'rime-crystal',
    after: [
      [
        'A Rime Crystal helps some Kindrels evolve.',
        'Only when they have the points, and only if you choose.',
      ],
    ],
  }),
  T.gift('undershore', 'net-seller', 'Net seller Oona', {
    before: [['Salt stings, and so does the root dark.', 'Here, these clear what ails a Kindrel.']],
    item: 'remedy-tonic',
    qty: 3,
    after: [['Remedy tonics heal and clear burns, sleep and such.', 'Good for the core.']],
  }),
  T.gift('halo-spire', 'bracket-clerk', 'Clerk Amsel', {
    before: [['Every challenger gets these. Rules of the bracket.']],
    item: 'stamina-draught',
    qty: 3,
    after: [['A draught gives back stamina in battle.', 'Long rounds up here. Sip wisely.']],
  }),
];
