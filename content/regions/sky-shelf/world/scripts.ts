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
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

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

/**
 * Town services, townsfolk and route travellers (track ENTRY-sky-shelf): a healer and a shop in
 * every town, at least six people with lines in each, and a few travellers with tips on the
 * routes. Boxes are short (two lines at most) and each tip says where to go or what to bring.
 */
export const SKY_SHELF_TOWNSFOLK: readonly TownTrigger[] = [
  // Tethergreen: the gate village.
  T.healer(
    'tethergreen',
    'tethergreen-healer',
    'Healer',
    ['Fresh through the arch? Let me look at your Kindrels.'],
    ['All rested. Anchorrest, just east, has a healer too.'],
  ),
  T.shop('tethergreen', 'tethergreen-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms. Stock up before the meadow.'],
  ]),
  T.folk('tethergreen', 'gate-warden', 'Warden Bryn', {
    flag: ARRIVED,
    before: [
      ['Chief Corrigan waits in Anchorrest. Follow the path east.'],
      ['Rest at the healer’s stall first if your Kindrels are tired.'],
    ],
    after: [
      ['The chief says you ask good questions. Keep asking.'],
      ['The arch home opens again once your work up here is done.'],
    ],
  }),
  T.folk('tethergreen', 'kite-kid', 'Kite kid', [
    ['I fly my kite off the edge every day. The string gets shorter.'],
    ['Gran says it’s the island sinking, not the string.'],
  ]),
  T.folk('tethergreen', 'meadow-forager', 'Forager', [
    ['Want to catch Kindrels? Go east through Anchorrest to Meadow Steps.'],
    ['The tall meadow on both sides of the path is full of them.', 'Bug and Grass types, mostly.'],
  ]),
  T.folk('tethergreen', 'hall-student', 'Hall challenger', [
    ['Starstone Hall is in Anchorrest. Orla Venn trains Astra types.'],
    ['Metal, Dark and Fighting moves hit them hard.', 'Metal types take their hits well, too.'],
  ]),
  T.folk('tethergreen', 'tether-elder', 'Tether elder', {
    flag: STORY_DONE,
    before: [
      ['This stone held the first island down, three hundred years ago.'],
      ['Now the islands sink a little more each month. Nobody knows why.'],
    ],
    after: [
      ['The island held all night. First time in four years.'],
      ['I sat by the stone and listened. It sounded steady.'],
    ],
  }),
  T.folk('tethergreen', 'lift-lineman', 'Lift lineman', {
    flag: STORY_DONE,
    before: [
      ['Gondolas join the islands, and wind lifts drop to the low ones.', 'All free to ride.'],
      ['Strangers in grey coats run the lift engines this season.', 'I don’t like it.'],
    ],
    after: [['The Wardens have the engines back. I oil them myself again.']],
  }),
  T.folk('tethergreen', 'post-courier', 'Courier', [
    ['Healer’s stall by the first house, shop by the second.'],
    ['Anchorrest has both too. I run letters there every morning.'],
  ]),

  // Anchorrest: the Wardens' town, Starstone Hall.
  T.healer(
    'anchorrest',
    'anchorrest-healer',
    'Healer',
    ['Starstone Hall is hard on Kindrels. Let me see yours.'],
    ['Rested. Orla’s hall is just up the steps.'],
  ),
  T.shop('anchorrest', 'anchorrest-shop-clerk', 'Shopkeeper', {
    flag: STORY_DONE,
    before: [['Orbs, salves and charms. The Wardens buy salve by the crate.']],
    after: [['Orbs, salves and charms. The Wardens buy less salve now.', 'A good sign.']],
  }),
  T.folk('anchorrest', 'arrival-warden', 'Lift Warden', {
    flag: ARRIVED,
    before: [['Chief Corrigan is about somewhere. He’ll find you.']],
    after: [
      ['Driftmere is next. The gondola is at the east end of Meadow Steps.'],
      ['Beat Starstone Hall first if you can. Orla likes a challenger.'],
    ],
  }),
  T.folk('anchorrest', 'meadow-forager', 'Forager', [
    ['Meadow Steps is through the east gap.'],
    ['Walk through the tall meadow and wild Kindrels come out to meet you.'],
  ]),
  T.folk('anchorrest', 'hall-student', 'Hall challenger', [
    ['Orla Venn’s hall. Astra types, and they hit hard.'],
    ['I lost twice. Next time I bring a Metal type.', 'They shrug off astra hits.'],
  ]),
  T.folk('anchorrest', 'stonemason', 'Stonemason', {
    flag: MARKER_READ,
    before: [
      ['I reset these steps every spring. This year they dropped twice.'],
      ['The chief keeps a marker stone somewhere. He checks it a lot.'],
    ],
    after: [['So it was the mines. I knew stone doesn’t sink on its own.']],
  }),
  T.folk('anchorrest', 'kite-flyer', 'Kite flyer', [
    ['Best wind on the Shelf is right here, off the south rim.'],
    ['Don’t lean too far. It’s a long way down to the clouds.'],
  ]),
  T.folk('anchorrest', 'gondola-rigger', 'Gondola rigger', [
    ['The Meadow gondola runs to Driftmere, from the far east of the Steps.'],
    ['Driftmere has the second hall. Air types: bring Electric, Rock or Ice.'],
  ]),
  T.folk('anchorrest', 'orchard-gardener', 'Gardener', [
    ['Island soil is thin. We grow what the wind lets us.'],
    ['My Kindrels pull the weeds. I pull my Kindrels out of the weeds.'],
  ]),

  // Driftmere: Updraft Hall, the gondola platform.
  T.healer(
    'driftmere',
    'driftmere-healer',
    'Healer',
    ['Gondola wobbles? It passes. Your Kindrels first.'],
    ['Rested. Mind the wind on the hall steps.'],
  ),
  T.shop('driftmere', 'driftmere-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms, carried over on the gondola.'],
  ]),
  T.folk('driftmere', 'arrival-warden', 'Lift Warden', {
    flag: ACADEMY_MET,
    before: [['The academy recruits on the platform. Hear them out, then decide.']],
    after: [
      ['Lattice is past Orchard Rise, up the cliff wall.'],
      ['Take a grapple line from the rigger’s rack to climb it.'],
    ],
  }),
  T.folk('driftmere', 'rigger', 'Rigger', [
    ['Take a grapple line from the rack beside me.'],
    ['It gets you up the cliff wall in Orchard Rise. Lattice is past it.'],
  ]),
  T.folk('driftmere', 'orchard-forager', 'Forager', [
    ['Orchard Rise is east. The groves are full of Bug and Grass types.'],
    ['After dark the deep wood wakes. Ghost and Dark types come out.'],
  ]),
  T.folk('driftmere', 'updraft-glider', 'Glider', [
    ['Updraft Hall is Ilka Sorrel’s. Quick Air types.'],
    ['Electric, Rock and Ice moves bring them down.'],
  ]),
  T.folk('driftmere', 'gondola-pilot', 'Gondola pilot', [
    ['The gondola back to Meadow Steps leaves from this platform.'],
    ['Never lost a passenger. Lost a hat or two.'],
  ]),
  T.folk('driftmere', 'grove-gardener', 'Gardener', [
    ['Driftmere grows the Shelf’s apples. The groves love the updraft mist.'],
  ]),
  T.folk('driftmere', 'island-student', 'Island student', {
    flag: LATTICE_MET,
    before: [
      ['The academy gave me a scholarship. My family could never pay.'],
      ['They say my Kindrel will be strong in a week. I can’t wait.'],
    ],
    after: [
      ['I heard about the Kindrels in Lattice. The ones who stand still.'],
      ['I’m keeping my Kindrel as it is. Strong or not.'],
    ],
  }),

  // Lattice: Mindforge Hall, the Lattice Works.
  T.healer(
    'lattice',
    'lattice-healer',
    'Healer',
    ['Cold out there. Let me warm your Kindrels up.'],
    ['Rested. The hall is up the steps, the Works to the east.'],
  ),
  T.shop('lattice', 'lattice-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms. Half my stock goes to the labs.'],
  ]),
  T.folk('lattice', 'arrival-warden', 'Lift Warden', {
    flag: CORE_SEEN,
    before: [['The Works are behind the big east door. They don’t take visitors.']],
    after: [
      ['The Wardens’ marker stone is by the gravity falls.'],
      ['Go back west to Frostcap Reach and take the north rim down.'],
    ],
  }),
  T.folk('lattice', 'engineer', 'Engineer', [
    ['Take a glow lantern from the crate beside me.'],
    ['The hollow core is dark. You’ll want light down there.'],
  ]),
  T.folk('lattice', 'cable-lineman', 'Cable lineman', {
    flag: LATTICE_MET,
    before: [
      ['Half the town hauls stone for the labs now. Good pay.'],
      ['Nobody asks what the stone is for.'],
    ],
    after: [
      ['Ida’s Pip came back from the labs too big and too quiet.'],
      ['We haul the stone that does that. I can’t stop thinking about it.'],
    ],
  }),
  T.folk('lattice', 'snow-skier', 'Skier', [
    ['Frostcap Reach is west. Ice and Water types in the snow.'],
    ['When stars fall, rare ones turn up on the ice field.'],
  ]),
  T.folk('lattice', 'works-porter', 'Porter', {
    flag: STORY_DONE,
    before: [
      ['I carry crates into the Works. Heavy ones.'],
      ['What comes out goes by air. Not my job to ask.'],
    ],
    after: [['No more crates. The Works are quiet. I’m glad.']],
  }),
  T.folk('lattice', 'ore-digger', 'Ore digger', [
    ['Mindforge Hall trains Psychic and Metal types.'],
    ['Fire and Terra for the metal ones. Dark for the psychic ones.'],
  ]),
  T.folk('lattice', 'lattice-kid', 'Lattice kid', [
    ['I want to be a hall master one day. A real one.'],
    ['Real means you train. No dials. No shortcuts.'],
  ]),

  // Undershore: Twinstep Hall, the docks, the root door.
  T.healer(
    'undershore',
    'undershore-healer',
    'Healer',
    ['Salt air and tired Kindrels. Let me help.'],
    ['Rested. The tide is kind today.'],
  ),
  T.shop('undershore', 'undershore-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms. Dry ones, if you’re lucky.'],
  ]),
  T.folk('undershore', 'arrival-warden', 'Lift Warden', {
    flag: RIGS_STOPPED,
    before: [['The root door is east, by the engine house.', 'The ore carts come out there.']],
    after: [
      ['Halo Spire is past the Shattered Isle, across the water.'],
      ['Get a reed skiff from the dockmaster, then take the wind lift.'],
    ],
  }),
  T.folk('undershore', 'dockmaster', 'Dockmaster', [
    ['Take a reed skiff from the rack beside me.'],
    ['It gets you out to the wind lift islet. Mind the swell.'],
  ]),
  T.folk('undershore', 'beachcomber', 'Beachcomber', [
    ['The shingle hides Water and Bug types. Walk the beach slowly.'],
    ['With a skiff you can find more out on the sea.'],
  ]),
  T.folk('undershore', 'net-mender', 'Net mender', [
    ['Twinstep Hall fights in pairs. Two on two, every battle.'],
    ['Bring two Kindrels that help each other.'],
  ]),
  T.folk('undershore', 'diver', 'Diver', [
    ['The root door by the engine house leads under the island.'],
    ['It’s dark down there. Bring a lantern.'],
  ]),
  T.folk('undershore', 'harbour-kid', 'Harbour kid', [
    ['I counted the waves today. Four hundred and twelve.'],
    ['Tomorrow I’ll count clouds. They hold still.'],
  ]),
  T.folk('undershore', 'engine-stoker', 'Engine stoker', {
    flag: STORY_DONE,
    before: [
      ['These lift engines are the Wardens’. Grey coats run them now.'],
      ['Orders from the top, they say. Which top?'],
    ],
    after: [['The Wardens have the engines back. I stoke for them again.']],
  }),

  // Halo Spire: the championship venue.
  T.healer(
    'halo-spire',
    'halo-healer',
    'Healer',
    ['Before the bracket or after it, rest here.'],
    ['Rested. Good luck up there.'],
  ),
  T.shop('halo-spire', 'halo-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms. Championship prices, sorry.'],
  ]),
  T.folk('halo-spire', 'arrival-warden', 'Lift Warden', {
    flag: STORY_DONE,
    before: [['Dr Strand is at the spire. The Wardens are right behind you.']],
    after: [
      ['The championship gate is at the spire door. Talk to it when ready.'],
      ['Rest first. Sixty-four trainers is a lot of battles.'],
    ],
  }),
  T.folk('halo-spire', 'spire-scholar', 'Academy scholar', {
    flag: STORY_DONE,
    before: [
      ['The academy paid for my books. I owe Dr Strand a lot.'],
      ['I just wish I knew what the scholarships cost.'],
    ],
    after: [
      ['The mines are closing. Dr Strand told us himself.'],
      ['I’m staying on to study. The slow way.'],
    ],
  }),
  T.folk('halo-spire', 'snow-sweeper', 'Snow sweeper', [
    ['I sweep the plaza for the championship. The wind undoes it.'],
    ['Sixty-four trainers will walk on this. It has to shine.'],
  ]),
  T.folk('halo-spire', 'wind-reader', 'Wind reader', [
    ['Wyrmrest Hall on the Shattered Isle trains Dragon types.'],
    ['Ice, Dragon and Light moves are what they fear.'],
  ]),
  T.folk('halo-spire', 'old-veteran', 'Veteran', [
    ['I battled here forty years ago. Lost in the first round.'],
    ['The High Council waits at the top of the bracket. Go well rested.'],
  ]),
  T.folk('halo-spire', 'lift-lineman', 'Lift lineman', [
    ['The wind lift back to the Shattered Isle is south of the plaza.'],
    ['It never stops. Even in a storm.'],
  ]),

  // Travellers on the routes.
  T.folk('meadow-steps', 'meadow-hiker', 'Hiker', [
    ['Walk through the tall meadow to meet wild Kindrels.'],
    ['The gondola east goes to Driftmere. The lift south, to Kiln Atoll.'],
  ]),
  T.folk('meadow-steps', 'lift-traveller', 'Traveller', [
    ['This wind lift drops to Kiln Atoll. Hot ground, Fire and Rock types.'],
    ['Water moves work well on both. Rest before you go.'],
  ]),
  T.folk('orchard-rise', 'trail-hiker', 'Hiker', [
    ['The grove is quiet by day. At night the deep wood wakes up.'],
    ['The gondola at the east end goes to Lee Scrub.'],
  ]),
  T.folk('orchard-rise', 'wall-climber', 'Climber', [
    ['This cliff needs a grapple line. The rigger in Driftmere has them.'],
    ['Up top: Frostcap Reach, then Lattice.'],
  ]),
  T.folk('kiln-atoll', 'survey-hiker', 'Surveyor', [
    ['Mind the steam vents. You can’t walk through them.'],
    ['A survey pick lies on this island. It digs the soft spots underground.'],
  ]),
  T.folk('lee-scrub', 'scrub-traveller', 'Traveller', [
    ['Deep sand slows you down. The sand-walker here has treads.'],
    ['Terra types in the scrub. Water and Grass moves work well.'],
  ]),
  T.folk('lee-scrub', 'sand-walker', 'Sand-walker', [
    ['Take a pair of dune treads from the bundle beside me.'],
    ['Deep sand won’t slow you down with them on.'],
  ]),
  T.folk('frostcap-reach', 'frost-hiker', 'Hiker', [
    ['Lattice is east along the ice road.'],
    ['The north rim leads down to the gravity falls.'],
  ]),
  T.folk('gravity-falls', 'falls-hiker', 'Hiker', [
    ['The water here falls up. Nobody can tell me why.'],
    ['Undershore is south, past the pool.'],
  ]),
  T.folk('shattered-isle', 'isle-traveller', 'Traveller', [
    ['Wyrmrest Hall is up the ice road, on the big fragment.'],
    ['The wind lift to Halo Spire is to the east.'],
  ]),
];
