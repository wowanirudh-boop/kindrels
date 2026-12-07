import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nettlepuff'),
  version: 1,
  concept:
    'A drifting air man-of-war: a pale-blue gas float with a swept sail crest and a gentle face, trailing magenta stinging tentacles knotted with nematocyst beads.',
  inspiration: [
    'the floating colonial siphonophore with a sail-crested gas float and long stinging tentacles',
    'dandelion and kite drift on canopy updrafts',
  ],
  catalog: {
    kind: 'shared',
    home: 'canopy',
    tier: 8,
    regions: [
      'tidewater',
      'terrace',
      'starwell',
      'fjord',
      'canopy',
      'sky-shelf',
      'iron-capital',
      'first-wilds',
    ],
  },
  habitats: [
    'rainforest canopy updrafts above the emergent trees',
    'step-pyramid summits and the overgrown ruins',
    'sinkhole mouths where warm air rises',
    'mangrove river mouth and Tidewater coasts',
    'terraced valleys, Starwell skies, fjord winds, the Sky-Shelf, Iron Capital rooftops and the First Wilds',
  ],
  plan: 'tentacled',
  motion: 'hover idle (drifts and bobs, tentacles sway); strike attack with the tentacle curtain',
  typeLogic:
    'Air: it never touches the ground and sails the wind on its crest, a swept crescent in sky blue. Poison: the magenta tentacles are lined with stinging knots.',
  palette: { base: '#9FD6F2', second: '#C83E9E', accent: '#4C7FE0', extra: '#F9D0EC' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'a swept crescent sail crest and a rear fin, sky-blue on a pale float',
  },
  hook: 'the swept blue sail crest on the float, over knotted magenta tentacles',
  anchors: [
    'pale-blue gel float with a gentle face at the front',
    'magenta scalloped gill frill under the float',
    'knotted magenta tentacles with pale-pink stinging beads',
  ],
  eyes: 'round, two, large, at the front of the float, blue iris; a small closed mouth line, no grin',
  stages: [
    {
      formId: formId('nettlepuff'),
      name: 'Nettlepuff',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air', 'poison'],
      change: 'base: a plump float with a small swept sail, a rear fin, a frill and three short tentacles',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('nettlesail'),
      name: 'Nettlesail',
      stage: 2,
      from: formId('nettlepuff'),
      cls: 'm',
      scale: 1,
      types: ['air', 'poison'],
      change:
        'the sail grows into a tall ruffled, pleated crest and the tentacles into a long curtain that reaches the ground',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other tentacled and floater forms; the swept sail crest is the read.',
    'Archetypes avoided: a round purple gas ghost with a grin (the float is pale blue, elongated, with a small closed mouth); a blue jellyfish with a red gem crown.',
    'No balloon knot or string: the float is a living bladder with a frill and a fin.',
  ],
  nameNotes:
    'Nettle (sting) + puff; + sail. Catalog slot sh-2-01; form slots sh-2-01-a Nettlepuff, sh-2-01-b Nettlesail.',
  alternates: ['Stingsail', 'Stingpuff'],
  lore: 'Canopy children count the Nettlepuffs drifting over the ruins: many means a dry, windy week ahead.',
};
