import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nettlepuff'),
  version: 2,
  concept:
    'A drifting air man-of-war: a pale-blue gas float with a crimped sail crest, a knot of magenta feeding polyps beneath it and trailing magenta stinging tentacles knotted with nematocyst beads. It has no face: it is a colony, not one head.',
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
    'Air: it never touches the ground and sails the wind on its crest, a crimped crescent in sky blue. Poison: the magenta tentacles are lined with stinging knots.',
  palette: {
    base: '#9FD6F2',
    second: '#C83E9E',
    accent: '#4C7FE0',
    extra: '#F9D0EC',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'a crimped crescent sail crest, sky-blue along the top of a pale float',
  },
  hook: 'the crimped blue sail crest on the float, over knotted magenta tentacles',
  anchors: [
    'pale-blue gel float drawn out into a blunt upturned front tip',
    'a knot of magenta feeding polyps under the float',
    'knotted magenta tentacles with pale-pink stinging beads',
  ],
  eyes: 'no face (the animal has no eyes): the two eye slots the renderer requires are drawn as two small magenta polyp knots in the cluster under the float (compound style, magenta iris), so nothing reads as a face',
  stages: [
    {
      formId: formId('nettlepuff'),
      name: 'Nettlepuff',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air', 'poison'],
      change:
        'base: a plump float with a low crimped sail, a knot of polyps and short tentacles hanging straight down',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('nettleruff'),
      name: 'Nettlefrill',
      stage: 2,
      from: formId('nettlepuff'),
      cls: 'm',
      scale: 1,
      types: ['air', 'poison'],
      change: 'A developing crest and the emerging markings of Nettlesail',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('nettlesail'),
      name: 'Nettlesail',
      stage: 3,
      from: formId('nettleruff'),
      cls: 'm',
      scale: 1,
      types: ['air', 'poison'],
      change:
        'the float lengthens and tilts nose-up, the sail grows into a tall crimped crest, and the tentacles grow into a long curtain streaming far behind as it drifts on the wind',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other tentacled and floater forms; the swept sail crest is the read.',
    'Archetypes avoided: a round purple gas ghost with a grin (the float is pale blue, elongated, and has no face); a blue jellyfish with a red gem crown.',
    'No balloon knot or string: the float is a living bladder over a knot of polyps.',
  ],
  nameNotes:
    'Nettle (sting) + puff; + sail. Catalog slot sh-2-01; form slots sh-2-01-a Nettlepuff, sh-2-01-b Nettlesail.',
  alternates: ['Stingsail', 'Stingpuff'],
  lore: 'Canopy children count the Nettlepuffs drifting over the ruins: many means a dry, windy week ahead.',
};
