import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('prismoth'),
  version: 1,
  concept:
    'The legendary of the Halo Spire: a great pale moth whose forewings carry concentric ring eyespots and whose hindwing tails end in radial points of light; a single halo ring hangs over its head.',
  inspiration: [
    'atlas and luna moths (broad eyespot forewings, long hindwing tails, feathery antennae)',
    'the 22-degree sun halo seen through high ice cloud',
    'a lighthouse lens ring',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the Halo Spire', 'high cold islands above the cloud line'],
  plan: 'moth',
  motion: 'slow hover with the wings breathing; swoop attack, the halo flaring',
  typeLogic:
    'Psychic: symmetrical wings with concentric ring eyespots that hold the gaze, and a halo ring. Light: hindwing tails that end in gold radial star points, a creature of the sun halo.',
  palette: { base: '#E7C6EE', second: '#8A5BB8', accent: '#FFD45C', extra: '#FBF4E6' },
  typeCueSlot: 'second',
  shapeCues: {
    psychic: 'near-symmetrical spread wings with concentric ring eyespots; one halo circle over the head',
    light: 'hindwing tails ending in gold radial star points',
  },
  hook: 'broad forewings with concentric violet ring eyespots, under a single floating halo ring',
  anchors: [
    'pale pink-violet wings with violet ring eyespots',
    'cream fur ruff and feathery violet antennae',
    'gold star-pointed hindwing tails',
  ],
  eyes: 'compound, large and violet, set on the sides of a small furred head',
  stages: [
    {
      formId: formId('prismite'),
      name: 'Chromamote',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['psychic', 'light'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('glasswing'),
      name: 'Dazzlewing',
      stage: 2,
      from: formId('prismite'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'light'],
      change: 'A developing crest and the emerging markings of Prismoth',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('prismoth'),
      name: 'Prismoth',
      stage: 3,
      from: formId('glasswing'),
      cls: 'xl',
      scale: 1,
      types: ['psychic', 'light'],
      change:
        'single form: a hovering moth with spread eyespot forewings, star-tailed hindwings, a cream ruff and a halo ring',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Peachflit (also spread wings over a small body) - Prismoth has scaled insect wings with ring eyespots and antennae, never membranes with finger bones.',
    'Archetypes avoided: a rainbow-winged sun bird; a dusty purple poison moth with compound red eyes; a small round fairy with a halo.',
  ],
  nameNotes: 'Prism + moth. Pronounced PRIZ-moth.',
  alternates: ['Parhelith', 'Pallumoth', 'Prismantle'],
  lore: 'When a ring appears around the sun over the Sky Shelf, islanders say Prismoth has opened its wings above the Halo Spire.',
};
