import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dripseed'),
  version: 3,
  concept:
    'A mangrove seedling sprite: a pod-bodied creature with a leafy head that drops into the delta, walks on its roots and grows into a walking mangrove.',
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
  hook: 'a pod creature with a leafy head and a brown propagule tail that walks on stilt roots',
  anchors: ['green pod body with a leafy head', 'brown stilt roots', 'pale leaves or a leaf canopy on top'],
  eyes: 'round, large and glossy, set high on the pod; a small smile',
  stages: [
    {
      formId: formId('dripseed'),
      name: 'Dripseed',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass'],
      change:
        'base: a small pod creature with a leafy head, a leaf arm, two root legs and its brown propagule tip as a tail',
      anatomy: ['roots', 'legs', 'tail', 'hands'],
    },
    {
      formId: formId('stiltsprout'),
      name: 'Stiltsprout',
      stage: 2,
      from: formId('dripseed'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'water'],
      change:
        'rises tall and narrow on three jointed stilt roots, with a neck and a leaf arm; a teal waterline appears',
      anatomy: ['roots', 'legs', 'hands'],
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
