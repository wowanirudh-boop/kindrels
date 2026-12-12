// Catalog slot: fj-leg-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('quallveil'),
  version: 1,
  concept:
    'The wanderer of the Fjord Isles: a vast drifting jellyfish with a lobed bell, a frilled oral curtain, tiers of stinging tentacles and a crest of floats.',
  inspiration: [
    'the lion’s mane jellyfish, with its lobed bell, folded oral curtain and long tentacle tiers',
    'colonial siphonophores of the open sea, with a gas-float crest above the colony',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp forests', 'fjords', 'Harrowhaven harbour'],
  plan: 'tentacled',
  motion: 'slow sway idle as it drifts; strike attack with the tentacles',
  typeLogic:
    'Poison: every tentacle carries stinging beads, and the sea around it tingles for a day after it passes.',
  palette: { base: '#9A4FB0', second: '#F2D3EE', accent: '#D4F25A', extra: '#7ED8CF' },
  typeCueSlot: 'accent',
  shapeCues: { poison: 'acid-lime stinging beads like drips on the tentacles, bubble floats, a violet bell' },
  hook: 'a lobed violet bell crowned by a cluster of teal floats, trailing tiers of stinging tentacles',
  anchors: [
    'violet bell with radial channels and a scalloped rim',
    'acid-lime sense-knobs along the rim',
    'a pale frilled oral curtain',
    'two tiers of trailing tentacles',
  ],
  eyes: 'keen, two, set under the bell rim between the lobes, lime irises',
  stages: [
    {
      formId: formId('quallip'),
      name: 'Quallip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['poison'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['tentacles', 'noLegs', 'floating', 'stinger'],
    },
    {
      formId: formId('rainveil'),
      name: 'Rainveil',
      stage: 2,
      from: formId('quallip'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change: 'A developing crest and the emerging markings of Quallveil',
      anatomy: ['tentacles', 'noLegs', 'floating', 'stinger'],
    },
    {
      formId: formId('quallveil'),
      name: 'Quallveil',
      stage: 3,
      from: formId('rainveil'),
      cls: 'l',
      scale: 1,
      types: ['poison'],
      change: 'single form (legendary): the wanderer',
      anatomy: ['tentacles', 'noLegs', 'floating', 'stinger'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other tentacled floaters; the float crest and the oral curtain keep it apart.',
    'Archetypes avoided: a blue jellyfish with red gems; a jellyfish with a face on its dome; a ghostly jellyfish with a crown.',
    'The eyes sit under the rim, never on the dome, so it never reads as a face on a blob.',
  ],
  nameNotes: 'Qualle (jellyfish) + veil. Legendary: exempt from the family sound rule.',
  alternates: ['Manevell', 'Driftveil'],
  lore: 'Quallveil is never in the same fjord twice. Harbours close their nets the week it drifts by, and the kelp grows twice as tall behind it.',
};
