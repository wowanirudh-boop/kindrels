import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dropod'),
  version: 2,
  concept:
    'A mangrove seed pod that drops into the delta, stands up on its roots and grows into a walking mangrove.',
  inspiration: [
    'mangrove propagules that fall and root upright in the mud',
    'stilt houses built over tidal water',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangroves', 'tidal flats'],
  plan: 'plant',
  motion: 'sway idle from the roots; strike with a leaf (Mangrovern slams)',
  typeLogic:
    'Grass: a plant. Water: it lives standing in the tide; the teal waterline marks how deep it wades.',
  palette: { base: '#4FA04A', second: '#CDEB8B', accent: '#2A9BC4', extra: '#8A5A3A' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'leaf ovals, sprouting leaves, a round leafy canopy',
    water: 'a teal waterline band on the lower body',
  },
  hook: 'a pointed propagule pod that walks on stilt roots',
  anchors: ['green pod body with a face', 'brown stilt roots', 'pale leaf pair or canopy on top'],
  eyes: 'round, large and glossy, set high on the pod; a small smile',
  stages: [
    {
      formId: formId('dropod'),
      name: 'Dropod',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass'],
      change: 'base: a big-faced pod with a brown tip, two leaves and two root nubs',
      anatomy: ['roots', 'legs'],
    },
    {
      formId: formId('stiltsprout'),
      name: 'Stiltsprout',
      stage: 2,
      from: formId('dropod'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'water'],
      change: 'rises tall and narrow on three straight stilt roots; a teal waterline appears',
      anatomy: ['roots', 'legs'],
    },
    {
      formId: formId('mangrovern'),
      name: 'Mangrovern',
      stage: 3,
      from: formId('stiltsprout'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'water'],
      change:
        'squats into a broad low trunk under a four-leaf crown, on a wide fan of five arching roots (wide and low where Stiltsprout is tall and narrow)',
      anatomy: ['roots', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a quadruped with a plant bulb on its back. This is a standing plant with no animal body.',
    'Archetypes avoided: a walking tree giant with a bark face; a sapling on a pot; a leafy palm-tree dinosaur.',
  ],
  nameNotes: 'Drop + pod; stilt + sprout; mangrove + -vern (cavern of roots). The pod/root idea links them.',
  alternates: ['Propagod', 'Rootstilt'],
  lore: 'A line of Mangroverns standing in the tide is how the delta keeps its shore.',
};
