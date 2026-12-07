import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('grazacia'),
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
    grass: 'a flat-topped leafy canopy of leaf ovals with yellow blossom, sage-green hide',
    normal: 'plain rounded body and soft wedge head of a grazer',
  },
  hook: 'a wide flat-topped acacia canopy carried on branching ossicone horns',
  anchors: [
    'bark-ridged long neck and legs',
    'hide patched like dry ground',
    'cream muzzle and belly, ochre bark hooves and horns',
  ],
  eyes: 'gentle, two, soft lower lid with acacia-yellow irises; a long cream muzzle',
  stages: [
    {
      formId: formId('grazacia'),
      name: 'Grazacia',
      stage: 1,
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
  nameNotes: 'Slot sw-leg-02. Graze + acacia. Legendary: no shared family sound needed.',
  alternates: ['Gracacia', 'Giracanth'],
  lore: 'Herds of the steppe rest only in its shade, and it never stands still where the rains will not follow.',
};
