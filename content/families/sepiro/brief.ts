import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sepiro'),
  version: 1,
  concept:
    'A fjord cuttlefish that hunts by pulsing rings of colour along its skin until its prey stops moving; the adult hovers in the cold deep with its arms raised and its whole mantle rippling with rings.',
  inspiration: [
    'cuttlefish: a mantle edged by a rippling fin skirt, W-shaped pupils, eight arms and two long tentacles with clubs',
    'the hypnotic passing-cloud colour displays cuttlefish use on prey',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp shallows in the fjords', 'cold deep water under the cliffs'],
  plan: 'tentacled',
  motion: 'Both stages swim in place with the fin skirt rippling and strike with the tentacles',
  typeLogic:
    'Psychic: concentric violet rings and the symmetry of the raised arm fan. Water: a gel skin, the fin skirt and the floating pose.',
  palette: { base: '#E07AB8', second: '#F8DDEC', accent: '#7E46C8', extra: '#F2C75A' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic:
      'concentric violet rings across the mantle and head; at stage 2 a large target ring and a raised, fanned arm display',
    water: 'a rippling fin skirt, gel skin and a floating, swimming pose',
  },
  hook: 'a pink mantle ringed with violet chromatophore circles and edged by a rippling pale fin skirt',
  anchors: [
    'pink gel skin with violet ring markings',
    'pale rippling fin skirt around the mantle',
    'gold eyes with a bar pupil, and curling arms with a club-tipped tentacle',
  ],
  eyes: 'large gold eyes with a horizontal bar pupil (the cuttlefish W-pupil); slightly lidded at stage 2',
  stages: [
    {
      formId: formId('sepiro'),
      name: 'Sepiro',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic', 'water'],
      change:
        'base: a young cuttlefish with a short mantle, a big head and short curling arms; small rings on the mantle',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('seprill'),
      name: 'Seprill',
      stage: 2,
      from: formId('sepiro'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'water'],
      change: 'A developing crest and the emerging markings of Sepiomind',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('sepiomind'),
      name: 'Sepiomind',
      stage: 3,
      from: formId('seprill'),
      cls: 'l',
      scale: 1,
      types: ['psychic', 'water'],
      change:
        'grows a long mantle with a wide fin skirt; one large target ring and smaller rings spread across it, and the front arms rise in a display fan',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Not an octopus or a squid: a broad mantle with a skirt fin all round, short arms and W-like bar pupils.',
    'Archetypes avoided: an upside-down squid with glowing spots; a round red octopus with a cannon-like snout; a jellyfish with a bell.',
    'The rings are skin pattern, not spots or eyes: they are always concentric bands.',
  ],
  nameNotes: 'Sepia (the cuttlefish genus word and its ink) + -ro; mind + sepia.',
  alternates: ['Ringsepia', 'Cuttlemind'],
  lore: "Fjord divers are told never to watch a Sepiro's rings for long; those who do lose track of the time.",
};
