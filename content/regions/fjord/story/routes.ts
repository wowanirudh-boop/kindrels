/**
 * Story on the way (track TOWNLIFE-fjord): one short scene on every route between Fjord towns,
 * played the first time the player steps onto the route's road, plus one roadblock. Each scene
 * shows a piece of the region's story the spine only talks about: the ferry wrecked when the
 * lamp went dark, Copperhold's tired cart Kindrels, the beacon lights seen flying to the caves,
 * the Front's leaflets and its boat at the drowned church, the Ministry of Supply's interest in
 * copper, the mine's Kindrels soaking in the vents, and the arena stands that wait for the lamp.
 *
 * The people the scenes name stand on the routes (`world/townlife.ts`, `FJORD_ROUTE_FOLK`) and
 * say more when the player talks to them; their lines change with the story flags.
 *
 * The roadblock: until Keeper Morrow sends the player to the drowned church (`fjord-clue`), the
 * Front's deckhand turns them back from the church porch on Kelp Sound. The church sign, where
 * the lieutenant's scene starts, stays in reach; the clue clears the porch.
 *
 * Each scene is an `enterTile` trigger, carried with the story triggers because the region pack
 * loads only `interact` triggers from `world/scripts.ts`. Scenes read and set only `fjord-` flags.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';

/** A route scene: fires on entering the rectangle [x, y, w, h] while `when` holds. */
export interface FjordRouteTrigger {
  id: string;
  on: 'enterTile';
  areaId: string;
  rect: readonly [number, number, number, number];
  region: 'fjord';
  when: FlagExpr;
  script: readonly EventCmd[];
}

const say = (speaker: string | undefined, ...lines: string[]): EventCmd =>
  speaker === undefined ? { cmd: 'say', lines } : { cmd: 'say', speaker, lines };
const emote = (actor: string, mark = '!'): EventCmd => ({ cmd: 'emote', actor, emote: mark });
const face = (actor: string, dir: 'up' | 'down' | 'left' | 'right'): EventCmd => ({
  cmd: 'face',
  actor,
  dir,
});

/** The flag a route scene sets once it has played. */
export const routeSeenFlag = (route: string): string => `fjord-route-${route}-seen`;

function scene(
  route: string,
  areaId: string,
  rect: readonly [number, number, number, number],
  script: readonly EventCmd[],
): FjordRouteTrigger {
  const seen = routeSeenFlag(route);
  return {
    id: `fjord-route-${route}`,
    on: 'enterTile',
    areaId,
    rect,
    region: 'fjord',
    when: `!${seen}`,
    script: [...script, { cmd: 'setFlag', flag: seen }],
  };
}

const RUTH = 'Ferry passenger Ruth';
const GEIR = 'Cart hand Geir';
const BERGLJOT = 'Hermit Bergljot';
const UNA = 'Front deckhand Una';
const FREYA = 'Front lookout Freya';
const KLARA = 'Surveyor Klara';
const TORGEIR = 'Mine hand Torgeir';
const FRODE = 'Carter Frode';

export const FJORD_ROUTE_SCENES: readonly FjordRouteTrigger[] = [
  // Harrowhaven → Heather Moor: the wreck's passengers camp on the strand.
  scene(
    'strand',
    'harrow-strand',
    [2, 14, 2, 4],
    [
      emote('passenger-ruth'),
      say(RUTH, 'You came from the harbour? Did you see her? The ferry, on the rocks?'),
      say(RUTH, 'I was aboard. No lamp, no warning, just a crunch and cold feet.'),
      say(RUTH, 'Next morning there was a leaflet in my case.', '‘Ask your Kindrels.’ That’s all it said.'),
    ],
  ),
  // Harrow Strand → Pinecrest and the Cliff Walk: Copperhold's carts cross the moor.
  scene(
    'moor',
    'heather-moor',
    [18, 12, 2, 4],
    [
      face('cart-hand-geir', 'left'),
      say(undefined, 'An ore cart rattles over the moor road, pulled by grey, slow Kindrels.'),
      say(
        GEIR,
        'Mind the road. Copperhold carts, from the old mine.',
        'Day and night since fish prices fell.',
      ),
      say(GEIR, 'Tired? They’re always tired. Who isn’t?'),
    ],
  ),
  // Pinecrest → the Pine Isles: a hermit saw where the beacon lights went.
  scene(
    'pine',
    'pine-isles',
    [0, 13, 3, 4],
    [
      say(undefined, 'A bell rings once from the far island. Then again, closer.'),
      say(
        BERGLJOT,
        'Visitors! Come over to my isle, if you have a skiff.',
        'I saw something the night the lamp went out.',
      ),
    ],
  ),
  // Harrow Strand → Beaconholm by water: the Front's boat at the drowned church.
  scene(
    'kelp',
    'kelp-sound',
    [20, 26, 9, 2],
    [
      say(undefined, 'Out on the Sound, a boat with a painted hull is moored at the drowned church.'),
      say(undefined, 'Its flag shows an open door. The Liberation Front’s sign.'),
    ],
  ),
  // Heather Moor → Beaconholm: leaflets on the wind at the whale-bone arch.
  scene(
    'cliff',
    'cliff-walk',
    [36, 12, 2, 2],
    [
      emote('front-lookout-freya'),
      say(undefined, 'A gust tears a handful of paper loose. Leaflets spin off over the cliff.'),
      say(FREYA, 'There go another fifty. The wind reads them first.'),
      say(FREYA, 'Liberation Front. We ask Kindrels what they want.', 'Somebody has to.'),
    ],
  ),
  // Pinecrest → the Vent Fields: the Ministry of Supply surveys the ice.
  scene(
    'glacier',
    'glacier-field',
    [22, 12, 2, 4],
    [
      face('surveyor-klara', 'left'),
      say(
        KLARA,
        'Careful! That flag marks the line of the new road.',
        'Ministry of Supply. Copper goes faster on a road.',
      ),
      say(KLARA, 'Whose copper? Whoever digs it. The Ministry doesn’t ask how.'),
    ],
  ),
  // The Glacier Field → Steamholt: the mine's Kindrels sleep in the steam.
  scene(
    'vents',
    'vent-fields',
    [6, 12, 2, 4],
    [
      say(undefined, 'By a warm pool, a cart Kindrel sleeps sitting up, still in its harness.'),
      say(
        TORGEIR,
        'Let it be. First warm sleep it’s had all week.',
        'Double shifts at the mine. It can’t stop, so it sleeps here.',
      ),
    ],
  ),
  // Steamholt → Northsound: the arena stands wait in the black sand.
  scene(
    'basalt',
    'basalt-flats',
    [26, 12, 2, 4],
    [
      emote('carter-frode', '…'),
      say(FRODE, 'Timber for the arena stands. Stuck to the axles in black sand.'),
      say(FRODE, 'No hurry, they say. Nobody cheers with the lamp dark.'),
    ],
  ),
];

/** The roadblock on Kelp Sound: the Front turns the player back from the church porch. */
export const FJORD_CHURCH_ROADBLOCK: FjordRouteTrigger = {
  id: 'fjord-route-church-porch',
  on: 'enterTile',
  areaId: 'kelp-sound',
  rect: [41, 3, 15, 6],
  region: 'fjord',
  when: '!fjord-clue',
  script: [
    emote('front-deckhand-una'),
    say(UNA, 'Oi! Front business up there. Lieutenant Sorley’s orders.'),
    say(UNA, 'Nobody goes up the porch till Hale says.', 'Come back when somebody sends you.'),
    { cmd: 'warp', area: 'kelp-sound', x: 47, y: 10, facing: 'up' },
  ],
};

/** Every route trigger: the eight scenes and the roadblock. */
export const FJORD_ROUTE_TRIGGERS: readonly FjordRouteTrigger[] = [
  ...FJORD_ROUTE_SCENES,
  FJORD_CHURCH_ROADBLOCK,
];
