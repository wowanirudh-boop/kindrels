// Catalog slot: sh-3-35; forms: jadebud=sh-3-35-a, jadespine=sh-3-35-b, jadebloom=sh-3-35-c, jadewraith=sw-rb-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jadebud'),
  version: 1,
  concept:
    'A night-blooming cactus creature: ribbed jade stems studded with areoles whose spines splay into glowing star points; the final opens one moon-white star-shaped bloom.',
  inspiration: [
    'barrel and saguaro cacti, and night-blooming cereus flowers that open once under the moon',
    'star charts: areoles as constellations of light points',
    'bleached cholla skeletons (a hollow wooden lattice) for the ghost branch',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'fjord', 'canopy'] },
  habitats: ['night dunes', 'observatory slopes', 'dry washes'],
  plan: 'plant',
  motion: 'sway idle from the roots; strike with a spiny arm',
  typeLogic:
    'Grass: a cactus. Light: its areole spines glow as radial star points and it blooms only by moonlight. Jadewraith, the Starwell branch, is what is left when a Jadespine dries out in the salt wind: a hollow lattice skeleton haunted by its own glow (ghost).',
  palette: { base: '#6FA36A', second: '#3E6A45', accent: '#FFF0B0', extra: '#F2B23A' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'areoles drawn as pale gold radial star points; a star-shaped moon-white bloom on the final',
    grass: 'ribbed cactus stems and arms, root legs with rootlets, a bud',
    ghost: 'a hollow lattice skeleton whose base frays into tapering wisps; it floats, with no roots',
  },
  hook: 'a ribbed jade cactus creature studded with glowing star-point areoles',
  anchors: [
    'jade ribbed body with dark rib grooves',
    'pale gold star-point areoles along the ribs',
    'a round face high on the front of the top stem',
  ],
  eyes: 'round, two, on the front of the top stem; a small mouth line',
  stages: [
    {
      formId: formId('jadebud'),
      name: 'Jadebud',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['light', 'grass'],
      change:
        'base: a round ribbed barrel head on a short stem, two small arm pads, root legs and a closed bud on top',
      anatomy: ['roots', 'legs'],
    },
    {
      formId: formId('jadespine'),
      name: 'Jadespine',
      stage: 2,
      from: formId('jadebud'),
      cls: 'm',
      scale: 1,
      types: ['light', 'grass'],
      change:
        'grows into a tall columnar cactus with two ribbed arms raised like a saguaro; the bud stays closed',
      anatomy: ['roots', 'legs'],
    },
    {
      formId: formId('jadebloom'),
      name: 'Jadebloom',
      stage: 3,
      from: formId('jadespine'),
      cls: 'l',
      scale: 1,
      types: ['light', 'grass'],
      change: 'the bud opens into a big moon-white star-shaped bloom with a gold centre',
      anatomy: ['roots', 'legs'],
    },
    {
      formId: formId('jadewraith'),
      name: 'Jadewraith',
      stage: 3,
      from: formId('jadespine'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'regional branch: a bleached cholla skeleton of jointed hollow lattice segments, pale wispy spines, no bloom; the roots are gone and its base frays into wisps',
      anatomy: ['floating'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-06): Jadespine levels up in Starwell while holding a Dry Husk (or at night on the salt flats) and dries into Jadewraith.',
    },
  ],
  lookAlikeWatch: [
    'Danger list: a quadruped with a plant bulb on its back. Jadebud is an upright cactus on root legs; the bud sits on its crown, not on a back.',
    'Archetypes avoided: a sombrero-and-maracas cactus caricature (no worn items, no props), a cactus-armed dancing figure (the arms are ribbed cactus arms, held up, not dancing).',
    'Nearest roster forms: Dropod and Stiltsprout (plant plan, root legs) differ by the ribbed cactus mass, the star areoles and colour.',
  ],
  nameNotes: 'Jade + bud; jade + spine; jade + bloom; jade + wraith.',
  alternates: ['Moonspine', 'Starcactus'],
  lore: 'Travellers in the Starwell dunes steer by Jadebloom flowers: they open only on clear nights, when the stars are out to steer by.',
};
