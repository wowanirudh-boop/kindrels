// Catalog slot: sh-3-35; forms: jadebud=sh-3-35-a, jadethorn=sh-3-35-b, jadefrond=sh-3-35-c, jadewraith=sw-rb-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jadebud'),
  version: 3,
  concept:
    'A pink-morph leaf katydid of the night dunes: a rose-pink nymph that crouches on long jumping legs, grows rose leaf wings whose veins glow moon-gold, and finally tents its wings into one big closed leaf; in the salt wind it can dry into a bleached skeleton leaf that hovers.',
  inspiration: [
    'pink-morph katydids (a real colour form: rose-pink leaf wings on a pale green insect)',
    'leaf-mimic katydids: wings shaped like a leaf with a midrib, side veins and a stalk, long antennae, a sabre-shaped ovipositor',
    'skeleton leaves (lace of bare veins) for the ghost branch',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'fjord', 'canopy'] },
  habitats: ['night dunes with desert shrubs', 'observatory slopes', 'dry washes'],
  plan: 'insect',
  motion:
    'breathe idle, always level; the nymph pounces, the adult strikes, the final slams down under its tented wings',
  typeLogic:
    'Grass: its wings are true leaves with a midrib, side veins and a stalk, and it hides in flowering shrubs as a pink leaf. Light: the veins glow moon-gold. Jadewraith, the Starwell branch, is a Jadethorn dried in the salt wind into a bleached skeleton leaf that hovers on lace wings trailing wisps (ghost).',
  palette: { base: '#E3899F', second: '#A6D9B4', accent: '#F4CF62', extra: '#9A4762' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a moon-gold glowing midrib and side veins on every leaf wing',
    grass: 'leaf-shaped wings with a midrib, side veins and a stalk; pale jade legs',
    ghost:
      'bleached rose lace skeleton-leaf wings of bare veins spread in a V, their tips fraying into mint wisps; glowing eyes; it hovers level with legs dangling',
  },
  hook: 'rose-pink leaf wings with glowing gold veins on a level katydid with long antennae and pale jade legs',
  anchors: [
    'rose-pink body and leaf wings over pale jade legs',
    'gold midrib and side veins on the wings',
    'very long rose antennae',
  ],
  eyes: 'round on the nymph, keen and then stern on the adults, deep rose iris; set high on a tall face',
  stages: [
    {
      formId: formId('jadebud'),
      name: 'Jadebud',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['light', 'grass'],
      change:
        'base: a rose-pink nymph crouched low and level on long smooth pale jade jumping legs, long antennae swept back, a small gold-veined wing bud on its back',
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
        'stands tall, its level body lifted high on long legs with the hind knees cocked above its back; rose leaf wings with glowing gold veins folded long past the tail, and a curved sabre ovipositor (its thorn)',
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
        'stays level but holds its rose wings tented high like one big closed leaf, with a gold midrib and a leaf stalk at the tip, and raises its long antennae forward',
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
        'regional branch: dried into a bleached rose skeleton leaf; it hovers level with its lace wings of bare veins spread in a V, their tips fraying into mint wisps, hind knees cocked and legs dangling',
      anatomy: ['legs', 'jaws', 'wings', 'floating'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-06): Jadethorn levels up in Starwell while holding a Dry Husk (or at night on the salt flats) and dries into Jadewraith.',
    },
  ],
  lookAlikeWatch: [
    'Not a plant with a face: an insect with six jointed legs, jaws, antennae and leaf-shaped wings.',
    'Archetypes avoided: an upright green spiky cactus-like humanoid with a flower ring. Every stage keeps a level, horizontal insect body on six legs, the legs are smooth (no spines), the colour is rose-pink over pale jade, and there are no round rings or eyespots anywhere.',
    'Nearest roster forms: the leaf mantises (Folihop, Mortwig, Sereclaw) and the rose-shield firefly (Kandlit). Jadebud has no raptorial forelegs and no lantern; it has long jumping hind legs, very long antennae, a tall katydid face and gold-veined leaf wings.',
    'No worn items or props.',
  ],
  nameNotes:
    'Jade + bud (a young leaf bud; the jade is its legs); jade + thorn (the curved sabre ovipositor at its tail); jade + frond (the wings tented into one big closed leaf, like a frond); jade + wraith.',
  alternates: ['Moonleaf', 'Rosehopper'],
  lore: 'Travellers in the Starwell dunes steer by Jadefrond: on clear nights the gold veins of its folded leaf wings glow in the shrubs like a pink leaf lit from within.',
};
