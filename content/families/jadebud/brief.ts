// Catalog slot: sh-3-35; forms: jadebud=sh-3-35-a, jadethorn=sh-3-35-b, jadefrond=sh-3-35-c, jadewraith=sw-rb-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jadebud'),
  version: 2,
  concept:
    'A moonlit leaf katydid of the night dunes: a jade nymph that crouches on huge spined jumping legs, grows leaf wings whose veins glow gold, and finally rears up to fan its wings open like a bloom, flashing glowing eyespots; in the salt wind it can dry into a bleached skeleton leaf that hovers.',
  inspiration: [
    'leaf-mimic katydids (leaf-shaped wings with a midrib and veins, long antennae, spined jumping legs, the startle display that flashes eyespots)',
    'night-blooming flowers that open once under the moon',
    'skeleton leaves (lace of bare veins) for the ghost branch',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'fjord', 'canopy'] },
  habitats: ['night dunes with desert shrubs', 'observatory slopes', 'dry washes'],
  plan: 'insect',
  motion: 'breathe idle; the nymph pounces, the adult strikes, the final slams down from its rearing display',
  typeLogic:
    'Grass: its wings are true leaves with a midrib and veins, and it hides in shrubs. Light: the veins glow with moon-gold dots and the final flashes glowing eyespots when it fans its wings like a bloom. Jadewraith, the Starwell branch, is a Jadethorn dried in the salt wind into a bleached skeleton leaf that hovers on lace wings trailing wisps (ghost).',
  palette: { base: '#6CB86F', second: '#2F5E45', accent: '#FFF0B0', extra: '#F2B23A' },
  typeCueSlot: 'accent',
  shapeCues: {
    light:
      'moon-gold glowing dots along the wing veins; gold-ringed glowing eyespots on the fanned wings of the final',
    grass: 'leaf-shaped wings with a midrib and side veins, jade green',
    ghost: 'bleached lace skeleton-leaf wings whose tips fray into mint wisps; it hovers with legs dangling',
  },
  hook: 'leaf wings with gold-glowing veins on a jade katydid with long antennae and spined jumping legs',
  anchors: [
    'jade green leaf body and wings with deep green legs and veins',
    'very long antennae swept back',
    'big spined jumping hind legs',
  ],
  eyes: 'round on the nymph, keen and then stern on the adults, amber iris; set high on a tall face',
  stages: [
    {
      formId: formId('jadebud'),
      name: 'Jadebud',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['light', 'grass'],
      change:
        'base: a wingless nymph crouched low on huge spined jumping legs, long antennae swept back, two glowing wing buds',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('jadethorn'),
      name: 'Jadethorn',
      stage: 2,
      from: formId('jadebud'),
      cls: 'm',
      scale: 1,
      types: ['light', 'grass'],
      change:
        'stands tall on its legs; leaf wings folded like a roof over its back, veins dotted with glowing gold',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('jadefrond'),
      name: 'Jadefrond',
      stage: 3,
      from: formId('jadethorn'),
      cls: 'l',
      scale: 1,
      types: ['light', 'grass'],
      change:
        'rears up on its hind legs with forelegs raised and throws both leaf wings open in a fan, flashing gold-ringed glowing eyespots',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('jadewraith'),
      name: 'Jadewraith',
      stage: 3,
      from: formId('jadethorn'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'regional branch: dried into a bleached skeleton leaf; it hovers on spread lace wings whose tips fray into mint wisps, legs dangling',
      anatomy: ['legs', 'jaws', 'wings', 'floating'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-06): Jadethorn levels up in Starwell while holding a Dry Husk (or at night on the salt flats) and dries into Jadewraith.',
    },
  ],
  lookAlikeWatch: [
    'Not a plant with a face: an insect with six jointed legs, jaws, antennae and leaf-shaped wings.',
    'Nearest roster forms: the leaf mantises (Folihop, Mortwig, Sereclaw). Jadebud has no raptorial forelegs; it has huge jumping hind legs, very long antennae and a tall katydid face, and its display fans the wings upward.',
    'Not the old cactus concept; no worn items or props.',
  ],
  nameNotes:
    'Jade + bud (a young leaf bud); jade + spine (its spined legs); jade + bloom (the wings fan open like a bloom); jade + wraith.',
  alternates: ['Moonleaf', 'Lanternhop'],
  lore: 'Travellers in the Starwell dunes steer by Jadefrond: on clear nights its glowing eyespots flash open in the shrubs like flowers that bloom only under the stars.',
};
