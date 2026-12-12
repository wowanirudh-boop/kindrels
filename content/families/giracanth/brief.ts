import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('giracanth'),
  version: 1,
  concept:
    'The ancient giant of the savanna steppe: a towering longneck with bark-ridged neck and legs whose branching horns carry a wide, flat-topped acacia canopy in bloom.',
  inspiration: [
    'giraffes and okapis: a sloping back, long legs, ossicone horns and a patched hide',
    'umbrella acacia trees on dry savanna, flat-topped and dotted with yellow blossom',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the savanna steppe', 'the gallery forest by the river'],
  plan: 'longneck',
  motion: 'slow sway idle (the canopy rustles); strike attack with the horned crown',
  typeLogic:
    'Grass: its horns have grown into a living acacia. Normal: under the tree it is a plain, patient grazing giant.',
  palette: { base: '#7E9A52', second: '#F1E6C4', accent: '#8C7A3E', extra: '#F4C83A' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'layered flat leafy canopy tiers with yellow puffball blossom, sage-green hide',
    normal: 'plain rounded body and soft wedge head of a grazer',
  },
  hook: 'gnarled forking acacia branches growing from its horns into a broad flat canopy in three tiers, wider than its body',
  anchors: [
    'bark-ridged long neck with a mane of dry grass',
    'ochre cracked-earth plates on the hide',
    'long jointed legs on ochre hooves; cream muzzle and belly',
  ],
  eyes: 'gentle, two, soft lower lid with acacia-yellow irises; a long cream muzzle',
  stages: [
    {
      formId: formId('giraspur'),
      name: 'Giraspur',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['grass', 'normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('spirethorn'),
      name: 'Vinedart',
      stage: 2,
      from: formId('giraspur'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'normal'],
      change: 'A developing crest and the emerging markings of Giracanth',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('giracanth'),
      name: 'Giracanth',
      stage: 3,
      from: formId('spirethorn'),
      cls: 'xl',
      scale: 1,
      types: ['grass', 'normal'],
      change: 'single form: legendary',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other longnecks; the tree crown is unique to it.',
    'Archetypes avoided: a quadruped with a plant bulb on its back (nothing grows from the back here); a long-necked sauropod with fruit at its neck; a two-headed giraffe.',
    'The canopy grows from the horns, above the head, so it reads as a crown, not a load.',
  ],
  nameNotes:
    'Slot sw-leg-02. Giraffe + acacia + -anth (flower). Renamed from Grazacia, whose first syllable matched Gravebat in the same region. Legendary: no shared family sound needed.',
  alternates: ['Grazacia', 'Gracacia'],
  lore: 'Herds of the steppe rest only in its shade, and it never stands still where the rains will not follow.',
};
