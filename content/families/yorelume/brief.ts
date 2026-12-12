// Catalog slot: fw-leg-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('yorelume'),
  version: 1,
  concept:
    'The Firstborn: the first Kindrel, a vast and gentle long-necked grazer of ivory hide marked with dawn gold, its small head crowned by a halo of pale living antler. It sleeps beneath the first nest, and no force can make it change.',
  inspiration: [
    'long-necked plant-eating dinosaurs: column legs with toe pads, a heavy tail, a small head high above the herd',
    'antlers and the first light of dawn breaking over a horizon',
    'old ivory and gold leaf on ancient carvings',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['the first nest', 'the ancient grassland at dawn'],
  plan: 'longneck',
  motion: 'a slow sway of the long neck; strike attack, bringing the haloed head down',
  typeLogic:
    'Light: the antler-halo glows pale and the hide is banded in dawn gold. Normal: the plain, original grazer from which every Kindrel descends, with no element beyond the dawn.',
  palette: { base: '#E8D9A8', second: '#EEBFAA', accent: '#EFA93A', extra: '#FFF8DC' },
  typeCueSlot: 'extra',
  shapeCues: {
    light:
      'a ring of pale antler with short tines raying outward like a sunrise, and dawn-gold bands across the back',
    normal: 'an unadorned grazer silhouette: column legs, deep body, long neck and tail',
  },
  hook: 'a halo of pale living antler, grown from the skull, ringing the small head',
  anchors: [
    'ivory hide with a pale dawn-rose chest, throat and belly',
    'dawn-gold bands across the back and tail',
    'thick elephantine legs with deep haunches and rose toe pads',
    'a heavy tapering tail',
  ],
  eyes: 'gentle, half-lidded and ancient; gold irises',
  stages: [
    {
      formId: formId('yorelit'),
      name: 'Yorelit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['light', 'normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('relicglow'),
      name: 'Relicglow',
      stage: 2,
      from: formId('yorelit'),
      cls: 'm',
      scale: 1,
      types: ['light', 'normal'],
      change: 'A developing crest and the emerging markings of Yorelume',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('yorelume'),
      name: 'Yorelume',
      stage: 3,
      from: formId('relicglow'),
      cls: 'colossal',
      scale: 1,
      types: ['light', 'normal'],
      change: 'single legendary form: a towering grazer with a halo of pale antler',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
      branchNote: 'Story anchor: met at the first nest in the finale; it cannot be caught by force.',
    },
  ],
  lookAlikeWatch: [
    'Nearest plan yardstick: the grey longneck; this form is far heavier, with a halo and a tail.',
    'Archetypes avoided: a white long-necked god-beast with a golden cross-shaped wheel around its waist; a blue long-necked sea creature carrying riders. The halo grows from the skull (antler, not a wheel or ring worn on the body), the creature is a land grazer, and nothing rides it.',
  ],
  nameNotes: 'Yore (long ago) + lume (light).',
  alternates: ['Firstlume', 'Dawnyore'],
  lore: 'Every Kindrel that has ever hatched carries a little of the Firstborn; when it wakes, all of them turn to face the first nest.',
};
