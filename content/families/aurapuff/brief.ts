import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('aurapuff'),
  version: 1,
  concept:
    'A golden sun-pufferfish that drifts in warm shallows and, when startled, inflates into a sphere of radial sun-ray spines and flashes light.',
  inspiration: [
    'pufferfish and porcupinefish that inflate and raise their spines',
    'a child’s drawing of the sun: a round face ringed with rays',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 8,
    regions: [
      'first-wilds',
      'tidewater',
      'terrace',
      'canopy',
      'iron-capital',
      'sky-shelf',
      'starwell',
      'fjord',
    ],
  },
  habitats: ['First Wilds tidal estuary shallows', 'sunny coastal shallows and warm pools in every region'],
  plan: 'round',
  motion: 'hovers with a slow fin flutter and bob; pounces with a flash',
  typeLogic:
    'Light: it stores sunlight in its skin and flashes it when it puffs up, so the cream spines stand out like radial sun rays around a gold disc.',
  palette: { base: '#F2C14E', second: '#FFF8E4', accent: '#EE7A3C', extra: '#B87A1C' },
  typeCueSlot: 'second',
  shapeCues: { light: 'a gold disc ringed by radial cream sun-ray spines, long and short alternating' },
  hook: 'the ring of radial sun-ray spines around the inflated round body',
  anchors: [
    'coral fins: a forked tail fin and fan-shaped pectoral fins with ray seams',
    'puckered coral lips and big round eyes on a cream-bellied face',
  ],
  eyes: 'round, large and glossy, set high on the front of the sphere',
  stages: [
    {
      formId: formId('auraflit'),
      name: 'Auraflit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['light'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'floating', 'jaws', 'tail'],
    },
    {
      formId: formId('cloudtuft'),
      name: 'Cloudtuft',
      stage: 2,
      from: formId('auraflit'),
      cls: 's',
      scale: 1,
      types: ['light'],
      change: 'A developing crest and the emerging markings of Aurapuff',
      anatomy: ['fins', 'floating', 'jaws', 'tail'],
    },
    {
      formId: formId('aurapuff'),
      name: 'Aurapuff',
      stage: 3,
      from: formId('cloudtuft'),
      cls: 's',
      scale: 1,
      types: ['light'],
      change:
        'single form: an inflated gold pufferfish ringed with sun-ray spines, forked tail fin, fan fins and pursed lips',
      anatomy: ['fins', 'floating', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Puffwick and Narwee (round water bodies); Aurapuff is ringed by rays and has no beak or horn.',
    'Archetypes avoided: a spiky blue-and-white pufferfish with a crown of spines; a starfish with a gem core; a round pink balloon singer. Gold with cream rays and coral fins, the rays radiate like a sun, not a crown.',
  ],
  nameNotes: 'Aura (a glow) + puff (pufferfish). Single form.',
  alternates: ['Sunpuff', 'Glowpuff'],
  lore: 'Fishers in the estuary say a sudden flash in the shallows is an Aurapuff that saw its own reflection.',
};
