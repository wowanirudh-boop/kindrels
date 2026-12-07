// Catalog slot: fj-x3-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('knotnymph'),
  version: 1,
  concept:
    'A pine-island mantis whose abdomen is scaled like a pine cone and whose zigzag raptor arms are needle-green with bark-brown spines.',
  inspiration: [
    'praying mantises and their folded raptorial forelegs with spined femurs',
    'pine cones (shingled woody scales) and pine-needle fascicles in their papery sheaths',
    'beard lichen on old island pines',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['pine islands', 'heath and moor at the forest edge'],
  plan: 'mantid',
  motion: 'sway idle (it rocks like a twig in the wind); strike attack',
  typeLogic:
    'Grass: pine needles, cone scales and lichen grow from its body. Bug: a jointed six-legged mantis with compound eyes.',
  palette: { base: '#4F7A3A', second: '#80522F', accent: '#A9C94E', extra: '#DCE2B4' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'fans of fresh green pine needles and a woody pine-cone abdomen with lichen tufts',
    bug: 'segmented body on six thin jointed legs, compound eyes, antennae, spined forelegs',
  },
  hook: 'a pine-cone abdomen of shingled bark scales',
  anchors: [
    'pine-green chitin with bark-brown cone abdomen',
    'pale lichen tufts on the thorax and a bark-brown ridged pronotum',
    'triangular head with brown mandibles and large lime compound eyes',
  ],
  eyes: 'compound, two, lime; a triangular head with brown mouthparts',
  stages: [
    {
      formId: formId('knotnymph'),
      name: 'Knotnymph',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass', 'bug'],
      change: 'base: a big-headed nymph with stubby folded forelegs and a cone-scaled abdomen curled up',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('knotprowl'),
      name: 'Knotprowl',
      stage: 2,
      from: formId('knotnymph'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'bug'],
      change:
        'its forelegs become zigzag raptor arms of needle-green with bark-brown spines and a folded hook, held ready to strike; it is longer and lower',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('knotscythe'),
      name: 'Knotscythe',
      stage: 3,
      from: formId('knotprowl'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'bug'],
      change: 'stands tall with the scythes raised; adds a hood of pine needles and lichen behind the head',
      anatomy: ['legs', 'claws', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other mantid-plan families; this one is the only one with a cone abdomen and needle arms.',
    'Archetypes avoided: a green mantis with blade arms and wings (no blades, no wings: the arms are needle bundles), a leaf-mantis with leaf-blade forearms.',
  ],
  nameNotes: 'Knot (pine knots) + nymph / prowl / scythe.',
  alternates: ['Conenymph', 'Needlemantis'],
  lore: 'On the pine islands a Knotscythe stands so still that crossbills try to pry seeds from its back.',
};
