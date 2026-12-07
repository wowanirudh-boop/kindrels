import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gazkin'),
  version: 1,
  concept:
    'A savanna gazelle whose pronking crest along the back is a fan of living dry-season grass that grows into a full plume mane.',
  inspiration: [
    'springbok: a cream-gold coat, a chestnut flank stripe, lyre horns and the white fan it raises along its back when it pronks',
    'fescue and feather grass on the steppe, standing in spiky tufts',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['savanna steppe', 'grass flats around the sun-clock pillars'],
  plan: 'ungulate',
  motion: 'breathe idle with the grass fan rippling; lunge attack (a stiff-legged bound)',
  typeLogic:
    'Normal: a plain, quick herd grazer with soft rounded body shapes. Grass: the back fan is living grass, green and spiky.',
  palette: { base: '#F6D98A', second: '#9C4A2C', accent: '#69B33E', extra: '#FBF7EE' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain, soft-rounded slender body and white belly',
    grass: 'spiky green grass-blade tufts standing along the back',
  },
  hook: 'a fan of green grass blades along the back: one tuft at stage 1, a raised fan at stage 2, a plume mane from poll to rump at stage 3',
  anchors: [
    'light cream-gold coat with a white belly',
    'a chestnut stripe along the flank and from the eye to the muzzle',
    'slender jointed legs on chestnut hooves',
  ],
  eyes: 'gentle (soft lower lid) with chestnut irises, large on the fawn',
  stages: [
    {
      formId: formId('gazkin'),
      name: 'Gazkin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'grass'],
      change: 'base: a leggy fawn with big ears and a big head, one grass tuft on the back',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('gazfescue'),
      name: 'Gazfescue',
      stage: 2,
      from: formId('gazkin'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'grass'],
      change:
        'alert, neck raised, one foreleg lifted; the fan grows to two tufts; adds short chestnut spike horns',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('gazveldra'),
      name: 'Gazveldra',
      stage: 3,
      from: formId('gazfescue'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'grass'],
      change:
        'tall and mid-bound, legs reaching fore and aft; the fan becomes a plume mane from the poll to the rump; the horns grow into a lyre',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling line (a woolly yak with stone steps, round and heavy); this line is slender and light with a green grass fan, never wool or stone.',
    'Archetypes avoided: a deer with flowers that change by season; a fire-maned galloping horse; a grassy-backed goat. No flowers, no flame mane.',
  ],
  nameNotes:
    'Slot sw-x3-07. Gaz (gazelle) + kin / fescue (a steppe grass) / veldra (veld, open grassland; renamed from Gazveld, read as one syllable). Every stage keeps "Gaz".',
  alternates: ['Gazblade', 'Pronkgrass'],
  lore: 'When a Gazveldra bounds, its mane scatters seed; herders say the steppe follows the herd, not the other way round.',
};
