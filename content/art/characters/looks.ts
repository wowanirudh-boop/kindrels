/**
 * The overworld looks (track C1): the player presets, the healer and the shopkeeper, the
 * townsfolk of each region, the six trainer classes, trainer-title archetypes and the hall
 * palettes by type. The cast is in `cast.ts`, faction uniforms in `factions.ts`. The resolver
 * (`src/game/world/render/actors/resolve.ts`) maps an NPC or trainer to one of these.
 *
 * Templates leave skin and hair colour open; the resolver picks them per NPC from its id, so
 * two fishers on the same pier do not look like twins.
 */
import type { AccessoryId, CharacterLook, HeadwearId, LookTemplate } from './types';

// ---- the player ------------------------------------------------------------------------------

/**
 * The player presets, chosen at new game (src/game/boot/lookPicker.ts); the save keeps the id
 * (world slice v3), and the first is the default for saves from before the choice. Four youths
 * with different skin tones, hair, headwear and outfit cuts, kept clear of the five rivals in
 * `cast.ts`. Decided (planning/decisions/C1.md §14): no preset pairs a cap with a jacket, so
 * none recalls a famous protagonist's signature outfit.
 */
export const PLAYER_LOOKS: readonly CharacterLook[] = [
  // Field explorer: tousled hair, goggles up on the forehead, an ochre field vest over a leaf-green
  // shirt, khaki shorts.
  {
    id: 'player-a',
    body: 'youth',
    hair: 'tousled',
    outfit: 'explorer-vest',
    headwear: 'goggles',
    accessory: 'satchel',
    palette: {
      skin: 0xeec3a0,
      hair: 0x3b2a20,
      main: 0x3f8f5f,
      second: 0x6b5a44,
      accent: 0xd99a3a,
      trim: 0xf2efe6,
      shoes: 0x4a3426,
    },
  },
  // Coastal walker: high ponytail, bare head, an orange zip top, navy trousers.
  {
    id: 'player-b',
    body: 'youth',
    hair: 'ponytail',
    outfit: 'jacket',
    headwear: 'none',
    accessory: 'satchel',
    palette: {
      skin: 0xa86f4b,
      hair: 0x231a16,
      main: 0xe76f2f,
      second: 0x2f3a52,
      accent: 0x2a9d8f,
      trim: 0xf2efe6,
      shoes: 0x2b2b33,
    },
  },
  // Hill rambler: auburn bob, a plum hooded parka with a yellow zip, boots and a backpack.
  {
    id: 'player-c',
    body: 'youth',
    hair: 'bob',
    outfit: 'parka',
    headwear: 'none',
    accessory: 'backpack',
    palette: {
      skin: 0xdca37c,
      hair: 0x8c3a24,
      main: 0x7b5ea7,
      second: 0x34404c,
      accent: 0xf0c04a,
      trim: 0xf2efe6,
      shoes: 0x2f2f36,
    },
  },
  // Workshop tinkerer: a topknot, denim overalls with a coral bib, a tool belt.
  {
    id: 'player-d',
    body: 'youth',
    hair: 'topknot',
    outfit: 'overalls',
    headwear: 'none',
    accessory: 'tool-belt',
    palette: {
      skin: 0x6b4630,
      hair: 0x17110e,
      main: 0x3f6fa8,
      second: 0x2e3a4a,
      accent: 0xd8604c,
      trim: 0xd8c9a8,
      shoes: 0x3a2a22,
    },
  },
];

// ---- service roles ---------------------------------------------------------------------------

/**
 * Healers: one uniform in every region, so a player finds one at a glance and never mistakes one
 * for the cast. An ankle-length teal gown, a white apron and a coral belt; no headwear, so
 * nothing on the head reads as white hair. Build, skin and hair vary per healer.
 */
export const HEALER_LOOK: LookTemplate = {
  body: 'adult',
  hair: 'bun',
  outfit: 'healer-gown',
  headwear: 'none',
  accessory: 'none',
  palette: { main: 0x1f8a84, second: 0x2e4a52, accent: 0xf7f4ec, trim: 0xe0605a, shoes: 0x3a3430 },
};

/**
 * Shopkeepers: one uniform in every region. A mustard shirt under a blue-and-white striped apron
 * with a pocket, and a blue visor. Build, skin and hair vary per shopkeeper.
 */
export const SHOPKEEPER_LOOK: LookTemplate = {
  body: 'stout',
  hair: 'crop',
  outfit: 'shop-apron',
  headwear: 'visor',
  accessory: 'none',
  palette: { main: 0xe0b04a, second: 0x3a3a48, accent: 0x2f5f9a, trim: 0x6a4a30, shoes: 0x3a2e28 },
};

/** Desk clerks (travel desk, ferry desk, registrar): a white shirt, a burgundy vest, glasses. */
export const CLERK_LOOK: LookTemplate = {
  body: 'adult',
  hair: 'swept',
  outfit: 'vest',
  headwear: 'none',
  accessory: 'glasses',
  palette: { main: 0xeeeae0, second: 0x3a3a48, accent: 0x7a2e3a, trim: 0x4a3a30, shoes: 0x2e2a28 },
};

// ---- townsfolk by region -----------------------------------------------------------------------

export interface RegionFolk {
  /** Garment colours the region's cloth comes in; the resolver picks one per NPC as `main`. */
  cloth: readonly number[];
  /**
   * Headwear and carried props of the region's culture: an NPC that is not in uniform may swap
   * its outfit's own for one of these (or go without), so a street of fishers is not one figure.
   */
  headwear: readonly HeadwearId[];
  accessories: readonly AccessoryId[];
  /** The region's townsfolk outfits. */
  folk: readonly LookTemplate[];
}

const pal = (main: number, second: number, accent: number, trim: number, shoes: number) => ({
  main,
  second,
  accent,
  trim,
  shoes,
});

export const REGION_FOLK: Readonly<Record<string, RegionFolk>> = {
  // Stilt-town fishers and traders on a river delta: straw hats, smocks, wraps, nets.
  tidewater: {
    cloth: [0x4f8aa4, 0x6a9a6a, 0xc98a4a, 0x9a5a5a, 0x5a7ab0],
    headwear: ['straw-hat', 'kerchief', 'headband', 'wide-hat'],
    accessories: ['net', 'satchel', 'lantern', 'scarf', 'backpack'],
    folk: [
      {
        body: 'adult',
        hair: 'crop',
        outfit: 'fisher-smock',
        headwear: 'straw-hat',
        accessory: 'net',
        palette: pal(0x4f8aa4, 0x7a6a50, 0xd8c08a, 0x6b4a2e, 0x5a4030),
      },
      {
        body: 'stout',
        hair: 'bun',
        outfit: 'trader-wrap',
        headwear: 'kerchief',
        accessory: 'satchel',
        palette: pal(0xc98a4a, 0x6a5a48, 0x3f8a7a, 0x7a4a2a, 0x5a4030),
      },
      {
        body: 'adult',
        hair: 'long',
        outfit: 'fisher-smock',
        headwear: 'none',
        accessory: 'none',
        palette: pal(0x6a9a6a, 0x5a5a6a, 0xe6d6a8, 0x6b4a2e, 0x5a4030),
      },
      {
        body: 'tall',
        hair: 'tousled',
        outfit: 'trader-wrap',
        headwear: 'straw-hat',
        accessory: 'lantern',
        palette: pal(0x9a5a5a, 0x5a5048, 0xe0b04a, 0x6b4a2e, 0x4a3a2c),
      },
    ],
  },
  // Monastery and rope-bridge folk: ochre and saffron robes, harnesses and rope coils.
  terrace: {
    // Ochre, maroon, slate, moss and indigo: robes are not all one colour.
    cloth: [0xc98a3a, 0x7a2e34, 0x5a6a7a, 0x6a7a4a, 0x3e4a6a],
    headwear: ['headband', 'beanie', 'hood', 'kerchief'],
    accessories: ['rope-coil', 'staff', 'backpack', 'scarf', 'lantern'],
    folk: [
      // A monastery monk in a maroon robe with an ochre sash.
      {
        body: 'adult',
        hair: 'bald',
        outfit: 'monk-robe',
        headwear: 'none',
        accessory: 'none',
        palette: pal(0x7a2e34, 0x5a3a2e, 0xd08a3a, 0x6b4a2e, 0x4a3a2c),
      },
      // A bridge-keeper in a slate harness with a rope coil.
      {
        body: 'adult',
        hair: 'braids',
        outfit: 'bridge-harness',
        headwear: 'beanie',
        accessory: 'rope-coil',
        palette: pal(0x5a6a7a, 0x4a4038, 0xc9a24a, 0x7a3a2a, 0x3a2e28),
      },
      // A terrace farmer: work tunic, straw hat, tools.
      {
        body: 'stout',
        hair: 'crop',
        outfit: 'overalls',
        headwear: 'straw-hat',
        accessory: 'tool-belt',
        palette: pal(0xe6dcc0, 0x6a7a4a, 0xd8b870, 0x6b4a2e, 0x4a3a2c),
      },
      // An elder of the monastery: ochre robe, staff.
      {
        body: 'elder',
        hair: 'topknot',
        outfit: 'monk-robe',
        headwear: 'none',
        accessory: 'staff',
        palette: pal(0xc98a3a, 0x7a5a3a, 0x7a2e34, 0x6b4a2e, 0x4a3a2c),
      },
      // A mountain herder in a padded jacket and headband.
      {
        body: 'adult',
        hair: 'long',
        outfit: 'vest',
        headwear: 'headband',
        accessory: 'backpack',
        palette: pal(0x3e4a6a, 0x4a4038, 0xc98a3a, 0x7a3a2a, 0x3a2e28),
      },
    ],
  },
  // Observatory scholars in desert garb: pale robes, headwraps, kaftans with banded hems, books.
  starwell: {
    cloth: [0xe8dcc0, 0xd8b88a, 0x3e4e8a, 0xb8603a, 0x8aa0b8],
    headwear: ['headwrap', 'hood', 'wide-hat', 'circlet'],
    accessories: ['book', 'satchel', 'staff', 'glasses', 'scarf'],
    folk: [
      {
        body: 'tall',
        hair: 'swept',
        outfit: 'desert-robe',
        headwear: 'headwrap',
        accessory: 'book',
        palette: pal(0xe8dcc0, 0xb89a6a, 0x3e4e8a, 0xb8903a, 0x7a5a3a),
      },
      {
        body: 'adult',
        hair: 'curls',
        outfit: 'scholar-kaftan',
        headwear: 'none',
        accessory: 'glasses',
        palette: pal(0x3e4e8a, 0x5a4a3a, 0xd8b88a, 0xc9a24a, 0x5a4030),
      },
      {
        body: 'adult',
        hair: 'long',
        outfit: 'desert-robe',
        headwear: 'hood',
        accessory: 'satchel',
        palette: pal(0xd8b88a, 0x8a6a4a, 0xb8603a, 0x7a5a3a, 0x6a4a30),
      },
      {
        body: 'elder',
        hair: 'crop',
        outfit: 'scholar-kaftan',
        headwear: 'headwrap',
        accessory: 'staff',
        palette: pal(0xb8603a, 0x6a5040, 0xe8dcc0, 0xc9a24a, 0x5a4030),
      },
    ],
  },
  // Sailors and lighthouse keepers on a cold coast: striped jerseys, oilskins, sou'westers, beanies.
  fjord: {
    cloth: [0x2f4f7a, 0xd8c04a, 0x8a2f3a, 0x5a7a8a, 0xe6e2d6],
    headwear: ['beanie', 'sou-wester', 'peaked-cap', 'hood'],
    accessories: ['rope-coil', 'lantern', 'scarf', 'net', 'backpack'],
    folk: [
      {
        body: 'adult',
        hair: 'crop',
        outfit: 'sailor-jersey',
        headwear: 'beanie',
        accessory: 'rope-coil',
        palette: pal(0xe6e2d6, 0x2f3e5a, 0x2f4f7a, 0x5a4a3a, 0x2e2e36),
      },
      {
        body: 'stout',
        hair: 'tousled',
        outfit: 'oilskin',
        headwear: 'sou-wester',
        accessory: 'none',
        palette: pal(0xd8c04a, 0x3a4048, 0xd8c04a, 0x4a4038, 0x2e2e36),
      },
      {
        body: 'elder',
        hair: 'crop',
        outfit: 'oilskin',
        headwear: 'peaked-cap',
        accessory: 'lantern',
        palette: pal(0x2f4f7a, 0x2f3540, 0x2f3e5a, 0xc9a24a, 0x2e2e36),
      },
      {
        body: 'adult',
        hair: 'braids',
        outfit: 'sailor-jersey',
        headwear: 'none',
        accessory: 'scarf',
        palette: pal(0x8a2f3a, 0x3a4250, 0xe6e2d6, 0x5a4a3a, 0x2e2e36),
      },
    ],
  },
  // Ruin explorers: khaki vests, pith hats, satchels, rolled sleeves.
  canopy: {
    cloth: [0xa89a5a, 0x6f8a4a, 0xc07a3a, 0x8a6a4a, 0x4a7a6a],
    headwear: ['pith-hat', 'headband', 'wide-hat', 'kerchief'],
    accessories: ['satchel', 'backpack', 'rope-coil', 'book', 'glasses'],
    folk: [
      {
        body: 'adult',
        hair: 'crop',
        outfit: 'explorer-vest',
        headwear: 'pith-hat',
        accessory: 'satchel',
        palette: pal(0xe6dcc0, 0x7a6a4a, 0xa89a5a, 0x6b4a2e, 0x4a3a2c),
      },
      {
        body: 'adult',
        hair: 'ponytail',
        outfit: 'explorer-vest',
        headwear: 'headband',
        accessory: 'backpack',
        palette: pal(0x6f8a4a, 0x5a4a3a, 0xc07a3a, 0x6b4a2e, 0x4a3a2c),
      },
      {
        body: 'tall',
        hair: 'tousled',
        outfit: 'vest',
        headwear: 'wide-hat',
        accessory: 'rope-coil',
        palette: pal(0xd8c8a0, 0x5a5040, 0x8a6a4a, 0x6b4a2e, 0x3a2e28),
      },
      {
        body: 'stout',
        hair: 'curls',
        outfit: 'tunic',
        headwear: 'kerchief',
        accessory: 'book',
        palette: pal(0x4a7a6a, 0x6a5a48, 0xc07a3a, 0x6b4a2e, 0x4a3a2c),
      },
    ],
  },
  // Plateau lab staff: white and pale-blue lab coats, jumpsuits, goggles, clipboards.
  'sky-shelf': {
    cloth: [0xf0f0ea, 0xbcd4e6, 0x6a8ab0, 0x9ab0a0, 0xe6c26a],
    headwear: ['goggles', 'visor', 'cap', 'beanie'],
    accessories: ['tool-belt', 'book', 'glasses', 'badge', 'satchel'],
    folk: [
      {
        body: 'adult',
        hair: 'swept',
        outfit: 'lab-coat',
        headwear: 'none',
        accessory: 'glasses',
        palette: pal(0xf0f0ea, 0x4a5a6e, 0x6a8ab0, 0x8a96a6, 0x33343c),
      },
      {
        body: 'adult',
        hair: 'bob',
        outfit: 'lab-coat',
        headwear: 'goggles',
        accessory: 'book',
        palette: pal(0xf0f0ea, 0x3e4a5a, 0x5aa0b8, 0x8a96a6, 0x33343c),
      },
      {
        body: 'stout',
        hair: 'crop',
        outfit: 'jumpsuit',
        headwear: 'cap',
        accessory: 'tool-belt',
        palette: pal(0x6a8ab0, 0x3e4a5a, 0xe6c26a, 0x5a6470, 0x2e2e36),
      },
      {
        body: 'tall',
        hair: 'bun',
        outfit: 'jumpsuit',
        headwear: 'visor',
        accessory: 'none',
        palette: pal(0xbcd4e6, 0x4a5a6e, 0xf0f0ea, 0x6a7a8a, 0x2e2e36),
      },
    ],
  },
  // Workers and officers of an industrial city: overalls, caps, helmets, brass-buttoned coats.
  'iron-capital': {
    cloth: [0x5a6a7a, 0x8a5a3a, 0x3e5a4a, 0x7a3a3a, 0x4a4a5a],
    headwear: ['cap', 'helmet', 'peaked-cap', 'beanie'],
    accessories: ['tool-belt', 'lantern', 'scarf', 'badge', 'satchel'],
    folk: [
      {
        body: 'stout',
        hair: 'crop',
        outfit: 'overalls',
        headwear: 'cap',
        accessory: 'tool-belt',
        palette: pal(0xd8cbb0, 0x4a5a7a, 0x4a5a7a, 0x8a6a3a, 0x2e2a28),
      },
      {
        body: 'adult',
        hair: 'tousled',
        outfit: 'overalls',
        headwear: 'helmet',
        accessory: 'lantern',
        palette: pal(0x8a5a3a, 0x3e3e48, 0xd8a03a, 0x6a6a70, 0x2e2a28),
      },
      {
        body: 'tall',
        hair: 'swept',
        outfit: 'officer-coat',
        headwear: 'peaked-cap',
        accessory: 'none',
        palette: pal(0x3e5a4a, 0x2e3a34, 0x3e5a4a, 0xc9a24a, 0x22242a),
      },
      {
        body: 'adult',
        hair: 'bun',
        outfit: 'shirt',
        headwear: 'none',
        accessory: 'scarf',
        palette: pal(0x7a3a3a, 0x3a3a44, 0xd8cbb0, 0x5a4a3a, 0x2e2a28),
      },
    ],
  },
  // Elders of the ancient wilderness: shawls, hide tunics, staffs, bone-and-bead circlets.
  'first-wilds': {
    cloth: [0x8a6a4a, 0x6a7a4a, 0xb88a5a, 0x5a5a6a, 0xa85a3a],
    headwear: ['circlet', 'hood', 'headband', 'kerchief'],
    accessories: ['staff', 'mantle', 'satchel', 'rope-coil', 'scarf'],
    folk: [
      {
        body: 'elder',
        hair: 'long',
        outfit: 'elder-shawl',
        headwear: 'circlet',
        accessory: 'staff',
        palette: pal(0x8a6a4a, 0x5a4a3a, 0xc9b07a, 0xd8d0b8, 0x4a3a2c),
      },
      {
        body: 'adult',
        hair: 'braids',
        outfit: 'hide-tunic',
        headwear: 'headband',
        accessory: 'satchel',
        palette: pal(0xb88a5a, 0x6a5a40, 0xa85a3a, 0x5a4a3a, 0x4a3a2c),
      },
      {
        body: 'elder',
        hair: 'bald',
        outfit: 'elder-shawl',
        headwear: 'hood',
        accessory: 'mantle',
        palette: pal(0x6a7a4a, 0x4a4a3a, 0xa85a3a, 0x8a7a5a, 0x4a3a2c),
      },
      {
        body: 'adult',
        hair: 'topknot',
        outfit: 'hide-tunic',
        headwear: 'none',
        accessory: 'rope-coil',
        palette: pal(0x5a5a6a, 0x5a4a3a, 0xb88a5a, 0x6b4a2e, 0x4a3a2c),
      },
    ],
  },
  // The university hub: students and staff.
  hub: {
    cloth: [0x3e6a9a, 0x8a3a4a, 0x4a7a5a, 0xc9a24a, 0x6a5a8a],
    headwear: ['cap', 'beanie', 'headband', 'visor'],
    accessories: ['backpack', 'book', 'satchel', 'glasses', 'scarf'],
    folk: [
      {
        body: 'youth',
        hair: 'tousled',
        outfit: 'jacket',
        headwear: 'none',
        accessory: 'backpack',
        palette: pal(0x3e6a9a, 0x3a3a48, 0xd8cbb0, 0x5a5a6a, 0x2e2e36),
      },
      {
        body: 'adult',
        hair: 'bob',
        outfit: 'shirt',
        headwear: 'none',
        accessory: 'book',
        palette: pal(0xe6e2d6, 0x4a4a5a, 0x8a3a4a, 0x6a5a4a, 0x3a2e28),
      },
      {
        body: 'adult',
        hair: 'crop',
        outfit: 'vest',
        headwear: 'none',
        accessory: 'glasses',
        palette: pal(0xe6e2d6, 0x3e4a3e, 0x4a7a5a, 0x6a5a4a, 0x3a2e28),
      },
    ],
  },
};

// ---- trainer classes ---------------------------------------------------------------------------

/** The six mechanical classes (`content/classes/`), for trainers that carry a `classId`. */
export const CLASS_LOOKS: Readonly<Record<string, LookTemplate>> = {
  // Builds and tinkers: goggles, jumpsuit, tool belt.
  artificer: {
    body: 'adult',
    hair: 'spiky',
    outfit: 'jumpsuit',
    headwear: 'goggles',
    accessory: 'tool-belt',
    palette: pal(0xc0703a, 0x3e3a40, 0x5ab0c0, 0x8a8a90, 0x2e2a28),
  },
  // Raises strong partners: hide tunic, a mantle of fur, bare arms.
  beastmaster: {
    body: 'stout',
    hair: 'tousled',
    outfit: 'hide-tunic',
    headwear: 'headband',
    accessory: 'mantle',
    palette: pal(0x8a5a3a, 0x4a3e34, 0xc9a070, 0x5a4030, 0x3a2e28),
  },
  // Trains hard: a sleeveless gi and a headband.
  'combat-specialist': {
    body: 'adult',
    hair: 'crop',
    outfit: 'battle-gi',
    headwear: 'headband',
    accessory: 'none',
    palette: pal(0xf0ece2, 0x3a3e4a, 0xc0303a, 0x2a2a30, 0x2e2a28),
  },
  // Field naturalist: wide hat, vest with pockets, satchel.
  naturalist: {
    body: 'adult',
    hair: 'long',
    outfit: 'vest',
    headwear: 'wide-hat',
    accessory: 'satchel',
    palette: pal(0xe6dcc0, 0x5a6a4a, 0x6a8a4a, 0x6b4a2e, 0x4a3a2c),
  },
  // Plans every turn: a long coat, glasses, a book.
  tactician: {
    body: 'tall',
    hair: 'swept',
    outfit: 'longcoat',
    headwear: 'none',
    accessory: 'book',
    palette: pal(0x3e4a6a, 0x2e3240, 0xd8cbb0, 0xc9a24a, 0x22242a),
  },
  // Guards and endures: a plain uniform, a helmet, a shoulder badge.
  warden: {
    body: 'stout',
    hair: 'crop',
    outfit: 'uniform',
    headwear: 'helmet',
    accessory: 'badge',
    palette: pal(0x5a7a6a, 0x3a443e, 0x5a7a6a, 0xd8b04a, 0x2e2a28),
  },
};

// ---- trainer titles ---------------------------------------------------------------------------

/**
 * Archetypes by keyword in a trainer's cosmetic title or an NPC's id, first match wins. About
 * 475 distinct titles share these; the region's cloth colours keep them local.
 */
export const TITLE_ARCHETYPES: readonly {
  words: readonly string[];
  look: LookTemplate;
  /** A uniform: worn as is, without the per-NPC headwear and prop variation. */
  fixed?: boolean;
}[] = [
  // Children first, so a quarry kid or a lantern kid is a kid, not a miner or a keeper.
  {
    words: ['kid', 'youngster', 'child', 'twin', 'scout', 'runner', 'courier'],
    look: {
      body: 'youth',
      hair: 'tousled',
      outfit: 'tunic',
      headwear: 'cap',
      accessory: 'satchel',
      palette: pal(0x5a8ab0, 0x4a4a5a, 0xe6a03a, 0x6a5a4a, 0x3a2e28),
    },
  },
  // Farmers: overalls, a straw hat, tools.
  {
    words: ['farmer', 'farmhand', 'harvester', 'grower', 'orchard'],
    look: {
      body: 'stout',
      hair: 'crop',
      outfit: 'overalls',
      headwear: 'straw-hat',
      accessory: 'tool-belt',
      palette: pal(0xe6dcc0, 0x5a7a4a, 0xc9a24a, 0x6b4a2e, 0x3a2e28),
    },
  },
  {
    words: ['angler', 'fisher', 'net', 'mudlark', 'beachcomber', 'pearl', 'clam', 'reed', 'punt'],
    look: {
      body: 'adult',
      hair: 'crop',
      outfit: 'fisher-smock',
      headwear: 'straw-hat',
      accessory: 'net',
      palette: pal(0x4f8aa4, 0x6a5a48, 0xd8c08a, 0x6b4a2e, 0x5a4030),
    },
  },
  {
    words: ['sailor', 'harbour', 'harbor', 'dock', 'boat', 'ferry', 'pilot', 'deckhand', 'captain', 'skiff'],
    look: {
      body: 'adult',
      hair: 'tousled',
      outfit: 'sailor-jersey',
      headwear: 'beanie',
      accessory: 'rope-coil',
      palette: pal(0xe6e2d6, 0x2f3e5a, 0x2f4f7a, 0x5a4a3a, 0x2e2e36),
    },
  },
  {
    words: ['diver', 'swimmer', 'surfer', 'canoe', 'paddler', 'wreck'],
    look: {
      body: 'adult',
      hair: 'swept',
      outfit: 'jumpsuit',
      headwear: 'goggles',
      accessory: 'none',
      palette: pal(0x2a7a9a, 0x2a3a4a, 0xe6c24a, 0x2a3a4a, 0x2a3a4a),
    },
  },
  {
    words: ['lighthouse', 'lamp', 'lantern'],
    look: {
      body: 'elder',
      hair: 'crop',
      outfit: 'oilskin',
      headwear: 'peaked-cap',
      accessory: 'lantern',
      palette: pal(0x2f4f7a, 0x2f3540, 0x2f3e5a, 0xc9a24a, 0x2e2e36),
    },
  },
  {
    words: ['monk', 'acolyte', 'abbot', 'pilgrim', 'novice', 'chanter', 'bell', 'shrine', 'prayer'],
    look: {
      body: 'adult',
      hair: 'bald',
      outfit: 'monk-robe',
      headwear: 'none',
      accessory: 'none',
      palette: pal(0xd08a3a, 0x8a5a3a, 0xa8452e, 0x6b4a2e, 0x4a3a2c),
    },
  },
  {
    words: ['mountain', 'climber', 'rope', 'bridge', 'walkway', 'line', 'rigger', 'lift', 'cable', 'lineman'],
    look: {
      body: 'adult',
      hair: 'braids',
      outfit: 'bridge-harness',
      headwear: 'beanie',
      accessory: 'rope-coil',
      palette: pal(0x8a7a5a, 0x5a4a3a, 0xc9a24a, 0x7a3a2a, 0x3a2e28),
    },
  },
  {
    words: ['star', 'astronom', 'scholar', 'archivist', 'scribe', 'sage', 'reader', 'student', 'professor'],
    look: {
      body: 'adult',
      hair: 'curls',
      outfit: 'scholar-kaftan',
      headwear: 'none',
      accessory: 'book',
      palette: pal(0x3e4e8a, 0x5a4a3a, 0xd8b88a, 0xc9a24a, 0x5a4030),
    },
  },
  {
    words: ['dune', 'nomad', 'caravan', 'desert', 'sand', 'oasis', 'well'],
    look: {
      body: 'tall',
      hair: 'swept',
      outfit: 'desert-robe',
      headwear: 'headwrap',
      accessory: 'satchel',
      palette: pal(0xd8b88a, 0x8a6a4a, 0xb8603a, 0x7a5a3a, 0x6a4a30),
    },
  },
  {
    words: [
      'explorer',
      'ruin',
      'archaeolog',
      'surveyor',
      'cartograph',
      'fossil',
      'ranger',
      'guide',
      'tracker',
    ],
    look: {
      body: 'adult',
      hair: 'crop',
      outfit: 'explorer-vest',
      headwear: 'pith-hat',
      accessory: 'satchel',
      palette: pal(0xe6dcc0, 0x7a6a4a, 0xa89a5a, 0x6b4a2e, 0x4a3a2c),
    },
  },
  {
    words: ['forager', 'forester', 'herbal', 'grove', 'vine', 'birdwatch', 'herder', 'gardener', 'botan'],
    look: {
      body: 'adult',
      hair: 'ponytail',
      outfit: 'vest',
      headwear: 'wide-hat',
      accessory: 'satchel',
      palette: pal(0xe6dcc0, 0x5a6a4a, 0x6a8a4a, 0x6b4a2e, 0x4a3a2c),
    },
  },
  {
    words: ['scientist', 'researcher', 'lab', 'technician', 'engineer', 'analyst', 'chemist', 'assistant'],
    look: {
      body: 'adult',
      hair: 'swept',
      outfit: 'lab-coat',
      headwear: 'none',
      accessory: 'glasses',
      palette: pal(0xf0f0ea, 0x4a5a6e, 0x6a8ab0, 0x8a96a6, 0x33343c),
    },
  },
  {
    words: ['storm', 'kite', 'wind', 'updraft', 'glider', 'sky', 'weather'],
    look: {
      body: 'adult',
      hair: 'spiky',
      outfit: 'parka',
      headwear: 'goggles',
      accessory: 'scarf',
      palette: pal(0x6a8ab0, 0x3e4a5a, 0xe6c24a, 0x5a6470, 0x2e2e36),
    },
  },
  {
    words: ['miner', 'digger', 'prospector', 'claim', 'quarry', 'blaster', 'driller', 'geolog', 'stonemason'],
    look: {
      body: 'stout',
      hair: 'crop',
      outfit: 'overalls',
      headwear: 'helmet',
      accessory: 'lantern',
      palette: pal(0xd8cbb0, 0x4a6286, 0xd9bf85, 0x6a6a70, 0x2e2a28),
    },
  },
  {
    words: [
      'smith',
      'stoker',
      'fitter',
      'welder',
      'hand',
      'mechanic',
      'worker',
      'foreman',
      'wheelwright',
      'mill',
    ],
    look: {
      body: 'stout',
      hair: 'tousled',
      outfit: 'overalls',
      headwear: 'cap',
      accessory: 'tool-belt',
      palette: pal(0x8a5a3a, 0x3e3e48, 0xd8a03a, 0x6a6a70, 0x2e2a28),
    },
  },
  {
    words: [
      'guard',
      'officer',
      'private',
      'sergeant',
      'soldier',
      'marshal',
      'warden',
      'sentry',
      'patrol',
      'detail',
    ],
    fixed: true,
    look: {
      body: 'adult',
      hair: 'crop',
      outfit: 'uniform',
      headwear: 'peaked-cap',
      accessory: 'badge',
      palette: pal(0x4a5a6a, 0x2e3440, 0x4a5a6a, 0xc9a24a, 0x22242a),
    },
  },
  {
    words: ['ice', 'snow', 'frost', 'glacier', 'skier', 'skater'],
    look: {
      body: 'adult',
      hair: 'tousled',
      outfit: 'parka',
      headwear: 'beanie',
      accessory: 'scarf',
      palette: pal(0xe6eef2, 0x3e4a5a, 0x5a8ab8, 0x8a96a6, 0x2e2e36),
    },
  },
  {
    words: ['elder', 'stone', 'shaman', 'oracle', 'hermit', 'mystic', 'seer', 'origin'],
    look: {
      body: 'elder',
      hair: 'long',
      outfit: 'elder-shawl',
      headwear: 'circlet',
      accessory: 'staff',
      palette: pal(0x8a6a4a, 0x5a4a3a, 0xc9b07a, 0xd8d0b8, 0x4a3a2c),
    },
  },
  {
    words: ['ash', 'ember', 'fire', 'cinder', 'vent', 'kiln', 'lava'],
    look: {
      body: 'adult',
      hair: 'spiky',
      outfit: 'jumpsuit',
      headwear: 'goggles',
      accessory: 'tool-belt',
      palette: pal(0xa8452e, 0x3e3434, 0xe6a03a, 0x6a6a70, 0x2e2a28),
    },
  },
  {
    words: ['fighter', 'brawler', 'boxer', 'martial', 'wrestler', 'veteran', 'sparring'],
    look: CLASS_LOOKS['combat-specialist'] as LookTemplate,
  },
  {
    words: ['activist', 'saboteur', 'agitator'],
    look: {
      body: 'adult',
      hair: 'crop',
      outfit: 'parka',
      headwear: 'kerchief',
      accessory: 'scarf',
      palette: pal(0xd8ccae, 0x4a4038, 0xc8553a, 0x5a4a3a, 0x3a2e28),
    },
  },
];

// ---- championship and halls --------------------------------------------------------------------

/** High council members and champions: a formal long coat with a mantle, gold trim. */
export const COUNCIL_LOOK: LookTemplate = {
  body: 'tall',
  hair: 'swept',
  outfit: 'longcoat',
  headwear: 'none',
  accessory: 'mantle',
  palette: pal(0x2e3a5a, 0x22283a, 0xe6dcc0, 0xd4a83a, 0x1e2028),
};

/** A hall's type sets the master's outfit, headwear, accessory and colours. */
export const HALL_TYPE_LOOKS: Readonly<Record<string, LookTemplate>> = {
  normal: {
    body: 'adult',
    hair: 'crop',
    outfit: 'vest',
    headwear: 'none',
    accessory: 'sash',
    palette: pal(0xd8cbb0, 0x5a5048, 0xa88a6a, 0x6b4a2e, 0x3a2e28),
  },
  fire: {
    body: 'adult',
    hair: 'spiky',
    outfit: 'battle-gi',
    headwear: 'headband',
    accessory: 'sash',
    palette: pal(0xd0482e, 0x3e2a26, 0xf0a030, 0x6a2a20, 0x2e2220),
  },
  water: {
    body: 'adult',
    hair: 'long',
    outfit: 'sailor-jersey',
    headwear: 'none',
    accessory: 'scarf',
    palette: pal(0x3a7ab8, 0x2a3a5a, 0x8ad0e0, 0xe6e2d6, 0x22283a),
  },
  grass: {
    body: 'adult',
    hair: 'braids',
    outfit: 'dress',
    headwear: 'straw-hat',
    accessory: 'satchel',
    palette: pal(0x5a9a4a, 0x3e5a34, 0xe6d080, 0x6b4a2e, 0x4a3a2c),
  },
  electric: {
    body: 'adult',
    hair: 'spiky',
    outfit: 'jacket',
    headwear: 'goggles',
    accessory: 'tool-belt',
    palette: pal(0xe6c22a, 0x2e3240, 0x3a4a6a, 0x8a8a90, 0x22242a),
  },
  ice: {
    body: 'tall',
    hair: 'bob',
    outfit: 'parka',
    headwear: 'hood',
    accessory: 'scarf',
    palette: pal(0xd8eef6, 0x3e5a7a, 0x7ab8d8, 0x8a96a6, 0x2e3440),
  },
  poison: {
    body: 'adult',
    hair: 'swept',
    outfit: 'longcoat',
    headwear: 'none',
    accessory: 'glasses',
    palette: pal(0x7a4a9a, 0x2e2a3a, 0xa8d04a, 0x5a4a6a, 0x22202a),
  },
  bug: {
    body: 'youth',
    hair: 'tousled',
    outfit: 'explorer-vest',
    headwear: 'pith-hat',
    accessory: 'net',
    palette: pal(0x8aa83a, 0x4a4a34, 0xd8c060, 0x6b4a2e, 0x3a2e28),
  },
  fighting: {
    body: 'stout',
    hair: 'topknot',
    outfit: 'battle-gi',
    headwear: 'none',
    accessory: 'sash',
    palette: pal(0xf0ece2, 0x2e2a2a, 0xa83a2e, 0x2a2a30, 0x2e2a28),
  },
  psychic: {
    body: 'tall',
    hair: 'long',
    outfit: 'cloak',
    headwear: 'circlet',
    accessory: 'none',
    palette: pal(0xd86aa8, 0x4a2e48, 0xf0d0e6, 0xd4a83a, 0x2e2230),
  },
  dark: {
    body: 'tall',
    hair: 'swept',
    outfit: 'cloak',
    headwear: 'hood',
    accessory: 'none',
    palette: pal(0x3e3a4e, 0x24222e, 0x7a6aa8, 0xa8a0b8, 0x1e1c24),
  },
  ghost: {
    body: 'elder',
    hair: 'long',
    outfit: 'monk-robe',
    headwear: 'none',
    accessory: 'lantern',
    palette: pal(0x6a5a8a, 0x3a344a, 0xb8e0d0, 0x8a80a0, 0x2a2632),
  },
  dragon: {
    body: 'tall',
    hair: 'spiky',
    outfit: 'longcoat',
    headwear: 'none',
    accessory: 'cape',
    palette: pal(0x3a5aa8, 0x2a2e48, 0xa83a3a, 0xd4a83a, 0x1e2030),
  },
  terra: {
    body: 'stout',
    hair: 'crop',
    outfit: 'overalls',
    headwear: 'wide-hat',
    accessory: 'tool-belt',
    palette: pal(0xa8784a, 0x5a4030, 0xd8b070, 0x6b4a2e, 0x3a2e28),
  },
  rock: {
    body: 'stout',
    hair: 'bald',
    outfit: 'hide-tunic',
    headwear: 'helmet',
    accessory: 'none',
    palette: pal(0x8a7a6a, 0x4a4038, 0xb8a888, 0x6a6058, 0x2e2a28),
  },
  air: {
    body: 'adult',
    hair: 'ponytail',
    outfit: 'jumpsuit',
    headwear: 'goggles',
    accessory: 'scarf',
    palette: pal(0x8ac0e0, 0x3e4a5a, 0xf0f0ea, 0x5a6470, 0x2e2e36),
  },
  metal: {
    body: 'adult',
    hair: 'crop',
    outfit: 'uniform',
    headwear: 'visor',
    accessory: 'tool-belt',
    palette: pal(0x8a96a6, 0x3e4450, 0x5ab0c0, 0xd8dce2, 0x22242a),
  },
  light: {
    body: 'adult',
    hair: 'curls',
    outfit: 'dress',
    headwear: 'circlet',
    accessory: 'mantle',
    palette: pal(0xf6eed2, 0x8a7a5a, 0xf0c04a, 0xd4a83a, 0x6a5a40),
  },
  astra: {
    body: 'tall',
    hair: 'long',
    outfit: 'desert-robe',
    headwear: 'circlet',
    accessory: 'cape',
    palette: pal(0x2a3070, 0x1e2040, 0xc0a8e6, 0xf0d070, 0x1a1c30),
  },
};

/**
 * Halls without a type are told apart by their philosophy and what they teach: the first theme
 * whose words appear in that text dresses the master. Halls with a type use `HALL_TYPE_LOOKS`.
 */
export const HALL_THEME_LOOKS: readonly { words: readonly string[]; look: LookTemplate }[] = [
  // The field and the weather: a storm-reader's parka and goggles.
  {
    words: ['weather', 'terrain', 'field changes'],
    look: {
      body: 'adult',
      hair: 'tousled',
      outfit: 'parka',
      headwear: 'goggles',
      accessory: 'scarf',
      palette: pal(0x4a8a8a, 0x2e3a44, 0xe6d080, 0x5a6470, 0x22262e),
    },
  },
  // Partners and doubles: a crew captain's coat with a bright sash.
  {
    words: ['doubles', 'partner', 'two '],
    look: {
      body: 'tall',
      hair: 'ponytail',
      outfit: 'longcoat',
      headwear: 'peaked-cap',
      accessory: 'sash',
      palette: pal(0x8a3a5a, 0x2e2a3a, 0xf0c04a, 0xe6dcc0, 0x22202a),
    },
  },
  // Endurance: a farmer who outlasts the storm.
  {
    words: ['endur', 'stamina', 'outlast'],
    look: {
      body: 'stout',
      hair: 'crop',
      outfit: 'overalls',
      headwear: 'straw-hat',
      accessory: 'tool-belt',
      palette: pal(0xe6dcc0, 0x5a7a4a, 0xc9a24a, 0x6b4a2e, 0x3a2e28),
    },
  },
  // Adaptation: a quick-change strategist with a book of copied plans.
  {
    words: ['adapt', 'versatil', 'copies'],
    look: {
      body: 'adult',
      hair: 'swept',
      outfit: 'vest',
      headwear: 'none',
      accessory: 'book',
      palette: pal(0xe6e2d6, 0x3a3a4a, 0x3a8a6a, 0xc9a24a, 0x22242a),
    },
  },
  // Precision and speed: a runner's top, a visor, nothing loose.
  {
    words: ['precision', 'speed', 'priority', 'moment'],
    look: {
      body: 'adult',
      hair: 'crop',
      outfit: 'track-top',
      headwear: 'visor',
      accessory: 'none',
      palette: pal(0xe6e2d6, 0x2e3440, 0xd0482e, 0x2e3440, 0x22242a),
    },
  },
  // Striking unseen: a hooded cloak.
  {
    words: ['dark', 'unseen', 'prediction'],
    look: {
      body: 'tall',
      hair: 'swept',
      outfit: 'cloak',
      headwear: 'hood',
      accessory: 'none',
      palette: pal(0x3a3e4e, 0x22242e, 0x4a4e64, 0xa8a0b8, 0x1e1c24),
    },
  },
  // Status and analysis: a scholar's kaftan and glasses.
  {
    words: ['status', 'cannot see', 'analyse'],
    look: {
      body: 'elder',
      hair: 'bun',
      outfit: 'scholar-kaftan',
      headwear: 'none',
      accessory: 'glasses',
      palette: pal(0x6a4a8a, 0x3a2e44, 0xa8d04a, 0xc9a24a, 0x2a2232),
    },
  },
];

/**
 * Each region's mark on its hall masters: a headwear and a carried prop that replace the type
 * template's, so two masters of the same type in different regions differ in silhouette, not
 * only in trim. Type still sets the outfit and colours; the rank cape is shared by all.
 */
export const REGION_MASTER_MARKS: Readonly<Record<string, Pick<LookTemplate, 'headwear' | 'accessory'>>> = {
  // Delta fishers: a wide straw hat and a net over the shoulder.
  tidewater: { headwear: 'straw-hat', accessory: 'net' },
  // Rope-bridge mountain folk: a headband and a rope coil.
  terrace: { headwear: 'headband', accessory: 'rope-coil' },
  // Observatory scholars: a head wrap and a book of star charts.
  starwell: { headwear: 'headwrap', accessory: 'book' },
  // Sailors and keepers: a sou'wester and a lantern.
  fjord: { headwear: 'sou-wester', accessory: 'lantern' },
  // Ruin explorers: a pith hat and a satchel.
  canopy: { headwear: 'pith-hat', accessory: 'satchel' },
  // Lab staff: goggles and a tool belt.
  'sky-shelf': { headwear: 'goggles', accessory: 'tool-belt' },
  // Officers of the city: a peaked cap and a badge.
  'iron-capital': { headwear: 'peaked-cap', accessory: 'badge' },
  // Elders: a circlet and a staff.
  'first-wilds': { headwear: 'circlet', accessory: 'staff' },
};
