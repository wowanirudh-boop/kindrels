// Catalog slot: sw-x2-12; forms: halnip=sw-x2-12-a, halkeep=sw-x2-12-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('halnip'),
  version: 1,
  concept:
    'A salt-lake crab whose carapace grows salt-crystal crusts; the final carries a crusted salt-tower carapace like a small fort, its claws studded with salt cubes.',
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
    'Rock: salt grows on it as hard angular cubes and crusts. Water: it lives in the brine pools and keeps its eye stalks and joints wet (teal brine tips).',
  palette: { base: '#E3A6A0', second: '#9A5560', accent: '#E8F4F6', extra: '#3E97A6' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'angular salt cubes (hexagon outlines with cube-face seams) crusting the carapace and claws',
    water: 'teal brine at the eye-stalk tips and leg joints; a smooth wet carapace with curved grooves',
  },
  hook: 'a crust of white salt cubes growing on the carapace, which rises into a spire of stacked salt cubes',
  anchors: [
    'pale coral-rose carapace with darker rose legs',
    'white salt-cube crystals',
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
        'base: a small wide crab crouched low, a cluster of three salt cubes on its carapace and one claw held up in guard',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('halkeep'),
      name: 'Halkeep',
      stage: 2,
      from: formId('halnip'),
      cls: 'l',
      scale: 1,
      types: ['rock', 'water'],
      change:
        'stands up high on long arched legs; the salt crust builds into a tall spire of stacked salt cubes, like a small fort, and the huge salt-studded claw is raised overhead',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a hermit crab in a borrowed shell or a crab with a rock or mushroom on its back; the tower is grown salt with cube seams, fused to the carapace, never a separate object.',
    'Not a building with a face: the face is a crab face (stalked eyes, mouthparts) at the front of the carapace, below the tower.',
  ],
  nameNotes: 'Halite + nip; halite + keep (a castle keep).',
  alternates: ['Saltpinch', 'Crustkeep'],
  lore: 'Caravans read the age of a salt lake by the height of its Halkeep towers.',
};
