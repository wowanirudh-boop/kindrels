/**
 * Faction uniforms (track C1): one rank-and-file and one officer template per faction in
 * `content/story/factions.ts`. Each faction owns two dominant colours and a headwear + outfit +
 * accessory silhouette, so members read as a group at a glance. Skin and hair colours are left
 * to the resolver.
 */
import type { LookTemplate } from './types';

export const FACTION_LOOKS: Readonly<Record<string, { grunt: LookTemplate; officer: LookTemplate }>> = {
  // Ascendancy: Halo Spire academy scientists. Ivory + violet, gold Astra trim; lab coat and visor.
  ascendancy: {
    grunt: {
      body: 'adult',
      hair: 'swept',
      outfit: 'lab-coat',
      headwear: 'visor',
      accessory: 'badge',
      palette: { main: 0xece8f2, second: 0x5a4c8c, accent: 0xd4a83a, trim: 0x8a7ab8, shoes: 0x3a3450 },
    },
    officer: {
      body: 'tall',
      hair: 'swept',
      outfit: 'longcoat',
      headwear: 'visor',
      accessory: 'book',
      palette: { main: 0xece8f2, second: 0x4a3e78, accent: 0xd4a83a, trim: 0xd4a83a, shoes: 0x3a3450 },
    },
  },
  // Dominion: Marshal-led Iron Fleet. Steel blue-grey + crimson, brass trim; plain helmet and uniform.
  dominion: {
    grunt: {
      body: 'adult',
      hair: 'crop',
      outfit: 'uniform',
      headwear: 'helmet',
      accessory: 'badge',
      palette: { main: 0x55687e, second: 0x353f50, accent: 0xa8343e, trim: 0xc9a24a, shoes: 0x2a2620 },
    },
    officer: {
      body: 'tall',
      hair: 'crop',
      outfit: 'officer-coat',
      headwear: 'peaked-cap',
      accessory: 'sash',
      palette: { main: 0x55687e, second: 0x353f50, accent: 0xa8343e, trim: 0xd8b45a, shoes: 0x2a2620 },
    },
  },
  // Continuum: acolytes of a physician; extraction rig and Astra lenses. Pale mint + dark sage; gown and goggles.
  continuum: {
    grunt: {
      body: 'adult',
      hair: 'bun',
      outfit: 'healer-gown',
      headwear: 'goggles',
      accessory: 'tool-belt',
      palette: { main: 0xbcdcc8, second: 0x4c6c62, accent: 0xf2f0e6, trim: 0xb07a4a, shoes: 0x4a3e34 },
    },
    officer: {
      body: 'adult',
      hair: 'bun',
      outfit: 'longcoat',
      headwear: 'goggles',
      accessory: 'glasses',
      palette: { main: 0xbcdcc8, second: 0x3e5c54, accent: 0xf2f0e6, trim: 0xb07a4a, shoes: 0x4a3e34 },
    },
  },
  // Liberation Front: Fjord ex-trainers who release Kindrels. Oatmeal wool + red-orange kerchief; parka and scarf.
  'liberation-front': {
    grunt: {
      body: 'adult',
      hair: 'tousled',
      outfit: 'parka',
      headwear: 'kerchief',
      accessory: 'scarf',
      palette: { main: 0xd8ccae, second: 0x2f4560, accent: 0xc8553a, trim: 0x7a6a50, shoes: 0x3e3226 },
    },
    officer: {
      body: 'adult',
      hair: 'tousled',
      outfit: 'longcoat',
      headwear: 'kerchief',
      accessory: 'rope-coil',
      palette: { main: 0xd8ccae, second: 0x2f4560, accent: 0xc8553a, trim: 0x8a5a3a, shoes: 0x3e3226 },
    },
  },
  // Preservation Order: secret wardens of the wild places. Moss olive + bark brown; hooded cloak.
  'preservation-order': {
    grunt: {
      body: 'adult',
      hair: 'long',
      outfit: 'cloak',
      headwear: 'hood',
      accessory: 'satchel',
      palette: { main: 0x6b7a3a, second: 0x5a4630, accent: 0xc9b47a, trim: 0x8a6a40, shoes: 0x3a2e22 },
    },
    officer: {
      body: 'adult',
      hair: 'long',
      outfit: 'hide-tunic',
      headwear: 'hood',
      accessory: 'staff',
      palette: { main: 0x6b7a3a, second: 0x5a4630, accent: 0xc9b47a, trim: 0xa88a50, shoes: 0x3a2e22 },
    },
  },
  // Lantern Market guild: Tidewater barge traders and sluice builders. Madder red + lantern amber.
  'lantern-guild': {
    grunt: {
      body: 'adult',
      hair: 'ponytail',
      outfit: 'fisher-smock',
      headwear: 'straw-hat',
      accessory: 'lantern',
      palette: { main: 0x9a3e38, second: 0x5e4a3a, accent: 0xf0b84a, trim: 0xc99a52, shoes: 0x6a4a30 },
    },
    officer: {
      body: 'adult',
      hair: 'ponytail',
      outfit: 'trader-wrap',
      headwear: 'headwrap',
      accessory: 'satchel',
      palette: { main: 0x9a3e38, second: 0x5e4a3a, accent: 0xf0b84a, trim: 0xf0b84a, shoes: 0x6a4a30 },
    },
  },
  // Keepers of Mistcloister: monastery hosts of the Elder. Dove-grey robes + lake blue; hooded, with a staff.
  'mistcloister-keepers': {
    grunt: {
      body: 'adult',
      hair: 'topknot',
      outfit: 'monk-robe',
      headwear: 'hood',
      accessory: 'staff',
      palette: { main: 0xb8b4ac, second: 0x6a665e, accent: 0x4f7fa8, trim: 0x4f7fa8, shoes: 0x5a4a3a },
    },
    officer: {
      body: 'adult',
      hair: 'topknot',
      outfit: 'monk-robe',
      headwear: 'circlet',
      accessory: 'lantern',
      palette: { main: 0xb8b4ac, second: 0x6a665e, accent: 0x4f7fa8, trim: 0xd8c27a, shoes: 0x5a4a3a },
    },
  },
  // Starwell Observatory: desert star-chart scholars. Night indigo + sand, brass; kaftan, headwrap, book.
  observatory: {
    grunt: {
      body: 'adult',
      hair: 'crop',
      outfit: 'scholar-kaftan',
      headwear: 'headwrap',
      accessory: 'book',
      palette: { main: 0x34428a, second: 0xd9cfb4, accent: 0xd9cfb4, trim: 0xd8b452, shoes: 0x6a5238 },
    },
    officer: {
      body: 'tall',
      hair: 'crop',
      outfit: 'desert-robe',
      headwear: 'headwrap',
      accessory: 'glasses',
      palette: { main: 0x34428a, second: 0xd9cfb4, accent: 0xd9cfb4, trim: 0xd8b452, shoes: 0x6a5238 },
    },
  },
  // Crater Claim Company: prospectors. Denim + dusty sand; overalls, wide hat and tool belt.
  'claim-company': {
    grunt: {
      body: 'stout',
      hair: 'crop',
      outfit: 'overalls',
      headwear: 'wide-hat',
      accessory: 'tool-belt',
      palette: { main: 0x4a6286, second: 0x8a7458, accent: 0xd9bf85, trim: 0x9a9a92, shoes: 0x5a3e28 },
    },
    officer: {
      body: 'adult',
      hair: 'crop',
      outfit: 'vest',
      headwear: 'wide-hat',
      accessory: 'satchel',
      palette: { main: 0xd9bf85, second: 0x4a6286, accent: 0xa04a2a, trim: 0x7a5232, shoes: 0x5a3e28 },
    },
  },
  // Copperhold: fishing company working the old copper mine. Copper brown + verdigris; oilskin, helmet, lantern.
  copperhold: {
    grunt: {
      body: 'stout',
      hair: 'crop',
      outfit: 'oilskin',
      headwear: 'helmet',
      accessory: 'lantern',
      palette: { main: 0x9a5a3a, second: 0x4a4e52, accent: 0x6fb59a, trim: 0xc87a45, shoes: 0x2e2a26 },
    },
    officer: {
      body: 'adult',
      hair: 'crop',
      outfit: 'longcoat',
      headwear: 'cap',
      accessory: 'badge',
      palette: { main: 0x9a5a3a, second: 0x4a4e52, accent: 0x6fb59a, trim: 0xc87a45, shoes: 0x2e2a26 },
    },
  },
  // Canopy Council: walkway towns run by consensus. Leaf green + blossom pink; tunic, headband, rope coil.
  'canopy-council': {
    grunt: {
      body: 'adult',
      hair: 'braids',
      outfit: 'tunic',
      headwear: 'headband',
      accessory: 'rope-coil',
      palette: { main: 0x6f9f3e, second: 0x7a5432, accent: 0xd96a8a, trim: 0xc9a46a, shoes: 0x5a3e28 },
    },
    officer: {
      body: 'adult',
      hair: 'braids',
      outfit: 'hide-tunic',
      headwear: 'headband',
      accessory: 'sash',
      palette: { main: 0x6f9f3e, second: 0x7a5432, accent: 0xd96a8a, trim: 0xd96a8a, shoes: 0x5a3e28 },
    },
  },
  // Lift Wardens: Sky Shelf lift engineers. Mustard + slate; jumpsuit, goggles, tool belt.
  'lift-wardens': {
    grunt: {
      body: 'adult',
      hair: 'tousled',
      outfit: 'jumpsuit',
      headwear: 'goggles',
      accessory: 'tool-belt',
      palette: { main: 0xd4a13a, second: 0x46505e, accent: 0x9ab4c8, trim: 0x5a6270, shoes: 0x2e3038 },
    },
    officer: {
      body: 'adult',
      hair: 'tousled',
      outfit: 'parka',
      headwear: 'goggles',
      accessory: 'rope-coil',
      palette: { main: 0xd4a13a, second: 0x46505e, accent: 0x9ab4c8, trim: 0x5a6270, shoes: 0x2e3038 },
    },
  },
  // The Assembly: Iron Capital's elected chamber, ushers and clerks. Wine + ivory, gold; vest, cap, ledger.
  assembly: {
    grunt: {
      body: 'adult',
      hair: 'crop',
      outfit: 'vest',
      headwear: 'cap',
      accessory: 'book',
      palette: { main: 0xe6dcc4, second: 0x6e2f45, accent: 0x6e2f45, trim: 0xc9a24a, shoes: 0x3a2a26 },
    },
    officer: {
      body: 'adult',
      hair: 'crop',
      outfit: 'longcoat',
      headwear: 'none',
      accessory: 'sash',
      palette: { main: 0x6e2f45, second: 0x4a3a40, accent: 0xe6dcc4, trim: 0xc9a24a, shoes: 0x3a2a26 },
    },
  },
};
