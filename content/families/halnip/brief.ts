// Catalog slot: sw-x2-12; forms: halnip=sw-x2-12-a, halkeep=sw-x2-12-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('halnip'),
  version: 1,
  concept:
    'A salt-lake crab whose carapace grows thick white salt crystals; the final carries a tall crown of salt crystals like a small fort, its claws studded with crystal points.',
  inspiration: [
    'shore and brine crabs of salt lakes (wide carapace, raised chelae, eyes on stalks)',
    'salt-pan crystal crusts and cubic halite growths',
    'salt-crust towers on dry salt lakes',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['Starwell salt flats and brine pools', 'crusted shores of the salt lake'],
  plan: 'crustacean',
  motion: 'breathe idle with a sideways sway; strike attack with the near claw (Halkeep slams)',
  typeLogic:
    'Rock: salt grows out of its carapace as hard, angular, faceted crystals. Water: it lives in the brine pools; a wavy teal brine line wets the lower carapace and its eye-stalk tips are teal.',
  palette: { base: '#E3A6A0', second: '#9A5560', accent: '#E8F4F6', extra: '#3E97A6' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'thick angular salt crystals with faceted points and seams growing out of the carapace and the claws',
    water:
      'a wavy teal brine line along the lower carapace and teal eye-stalk tips; a smooth wet carapace with curved grooves',
  },
  hook: 'thick white salt crystals growing out of the carapace, which rise into a tall crown of crystals',
  anchors: [
    'pale coral-rose carapace with darker rose legs',
    'thick white faceted salt crystals growing out of the shell',
    'bead eyes on short stalks with teal tips',
  ],
  eyes: 'bead, two, on short stalks at the front of the carapace',
  stages: [
    {
      formId: formId('halnip'),
      name: 'Halnip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'water'],
      change:
        'base: a small wide crab crouched low on four thick legs, three salt crystals growing out of its carapace, both claws held low in front',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('halclaw'),
      name: 'Halclaw',
      stage: 2,
      from: formId('halnip'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'water'],
      change: 'A developing crest and the emerging markings of Halkeep',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('halkeep'),
      name: 'Halkeep',
      stage: 3,
      from: formId('halclaw'),
      cls: 'l',
      scale: 1,
      types: ['rock', 'water'],
      change:
        'stands up high on long arched legs; the crystals grow into a tall crown of five, like a small fort, and the huge crystal-studded claw is raised overhead',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a hermit crab in a borrowed shell or a crab with a rock or mushroom on its back; the crystals grow out of the carapace, fused to it, never a separate object.',
    'Not a building with a face: the face is a crab face (stalked eyes, mouthparts) at the front of the carapace, below the crystals.',
  ],
  nameNotes: 'Halite + nip; halite + keep (a castle keep).',
  alternates: ['Saltpinch', 'Crustkeep'],
  lore: 'Caravans read the age of a salt lake by the height of its Halkeep towers.',
};
