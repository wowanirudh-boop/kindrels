import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mournloom'),
  version: 1,
  concept:
    "The Loom's sad guardian under the step-pyramid: an ancient giant ground sloth, forced to evolve by the ruin-builders, with astra crystals driven through its shaggy back strung tip to tip with glowing warp-and-weft loom threads.",
  inspiration: [
    'extinct giant ground sloths (massive and hunched, long hooked claws, walking on the sides of their curled hands, a long face)',
    'a weaving loom: warp and weft threads crossing on a frame',
    'star-sapphire and quartz crystals with a star spark',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['the Loom chamber under the step-pyramid', 'the great sinkhole floor'],
  plan: 'heavy',
  motion: 'breathes slowly and heavily, head low; slams down with its hooked claws',
  typeLogic:
    'Astra: the Loom forced star crystals through its back, strung with glowing gold threads and a star spark. Dark: deep indigo shaggy fur, a hunched mournful bulk that lives in the dark under the pyramid.',
  palette: { base: '#3E3A70', second: '#A49CCB', accent: '#F4DC8C', extra: '#8F6BE8' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra:
      'large faceted star-gold and violet crystals erupting along the spine, crossed by glowing threads, the tallest carrying a four-point star spark',
    dark: 'a huge hunched indigo bulk with shaggy hanging fur, drooping sad eyes and a low head',
  },
  hook: 'a ridge of star-gold crystals erupting through the fur of the hunched back, joined tip to tip by glowing loom threads',
  anchors: [
    'deep indigo shaggy fur with a dusty lilac long face',
    'long hooked claws curled under its knuckles',
    'drooping, sad eyes under a heavy fur brow',
    'a thick tail propping it like a tripod',
  ],
  eyes: 'gentle, half-lidded and drooping at the outer corner, with a gold iris',
  stages: [
    {
      formId: formId('mournbud'),
      name: 'Mournbud',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['astra', 'dark'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
    {
      formId: formId('veilweft'),
      name: 'Veilspun',
      stage: 2,
      from: formId('mournbud'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'dark'],
      change: 'A developing crest and the emerging markings of Mournloom',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
    {
      formId: formId('mournloom'),
      name: 'Mournloom',
      stage: 3,
      from: formId('veilweft'),
      cls: 'colossal',
      scale: 1,
      types: ['astra', 'dark'],
      change:
        'single legendary form: a hunched giant ground sloth with a ridge of crystals and loom threads on its back',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a sleeping round-bellied giant, a crystal-backed armoured dinosaur, a gorilla-like dark ape, a lazy sloth hanging from a branch.',
    'It stands on all fours, knuckle-walking on curled claws; no armour plates, the crystals grow from fur along thread lines.',
    'Nearest roster forms: Ledgehorn and Tierback (stepped back ridge): Mournloom has no steps and no horns, and its back carries faceted crystals with glowing threads, not stone steps.',
  ],
  nameNotes: 'Mourn (its sorrow) + loom (the engine it guards). 9 letters.',
  alternates: ['Mournwarp', 'Mosswarden', 'Murkweft'],
  lore: 'Every crystal on its back is a thread the Loom pulled through it; the ruin-builders called it the Weaver, and it still waits for them to come back.',
};
