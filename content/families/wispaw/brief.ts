// Catalog slot: fw-x2-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wispaw'),
  version: 1,
  concept:
    'A ghost lemur of the giant-tree forest: a big-eyed early primate on long climbing arms whose ringed, curling tail frays into mist; it grows tall and spectral, with long clawed hands and a lantern glow in its tail rings.',
  inspiration: [
    'early primates and ring-tailed lemurs (the Roman "lemures" were restless spirits)',
    'paper lanterns carried through a night forest',
    'morning mist curling off a forest floor',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds giant-tree forest canopy', 'mossy roots of the origin tree at dusk'],
  plan: 'climber',
  motion:
    'Wispaw sways on its long arms and pounces; Wispector hovers upright on legs that fade into mist and swoops',
  typeLogic:
    'Ghost: a creature named for the spirits of the dead, pale as mist, its tail fading into vapour and, when grown, glowing like a lantern carried at night.',
  palette: { base: '#A8B8D8', second: '#EEF0F8', accent: '#6C5A9E', extra: '#3E3C5C' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost: 'pale misty blue fur, a tail that frays into pale mist, dusk-violet rings and huge night eyes',
  },
  hook: 'a long tail with dusk-violet rings curled into a big spiral, its fur fraying into pale mist off the curl',
  anchors: [
    'pale ghost-blue fur with a mist-white cheek ruff and muzzle',
    'huge round night eyes with violet irises',
    'long arms that reach the ground, a crouching hind leg',
  ],
  eyes: 'large and round with violet irises (night sight); Wispector narrows them to keen eyes',
  stages: [
    {
      formId: formId('wispaw'),
      name: 'Wispaw',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a young, round lemur with a big head and huge eyes, crouched on long arms, tufted ears, a pointed muzzle with a dark nose, a ringed spiral tail whose fur frays into mist',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('wiswhisk'),
      name: 'Wiswhisk',
      stage: 2,
      from: formId('wispaw'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Wispector',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('wispector'),
      name: 'Wispector',
      stage: 3,
      from: formId('wiswhisk'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'stands upright and tall with a long body, one long arm reaching out with long pale hooked fingers; its lower legs fade into mist wisps so it hovers, and one ring at the top of the tail spiral glows lantern gold',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws', 'floating'],
      branchNote: 'Suggested condition: level up at night in the giant-tree forest.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: other climbers (long arms, curling tail); keep the ringed spiral tail and its mist as the read.',
    'Archetypes avoided: a purple ghost blob with a wide grin and floating hands; a pink psychic cat-monkey with a long thin tail; a monkey with a hand on the end of its tail.',
    'No floating disembodied parts: the arms, legs and tail are all attached and jointed.',
  ],
  nameNotes: 'Wisp + paw; wisp + spectre + -or. Both share the Wisp- prefix; no other family uses it.',
  alternates: ['Mistlemur', 'Hazepaw', 'Lanternlemur'],
  lore: 'Travellers lost in the giant-tree forest follow a small swinging light; it is a Wispector, and it leads them home if they are quiet.',
};
