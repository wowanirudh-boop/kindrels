import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mittenbud'),
  version: 1,
  concept:
    'A summit rosette plant creature wrapped in silver-furred, mitten-shaped leaves that it holds out like hands; it grows tall as a candle, its stacked furred leaves crowned by a glowing golden flower spike.',
  inspiration: [
    'high-altitude woolly rosette plants that wrap their leaves in silver fuzz against the frost and keep dead leaves as an insulating trunk',
    'a candle lit in a frost-bound window, and knitted mittens with a thumb',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['frost-capped table-mountain summit', 'misty summit meadows by the ruin steps'],
  plan: 'plant',
  motion: 'sways from its roots; strikes with a mitten leaf',
  typeLogic:
    'Ice: a frost-proof summit plant, silver-furred and frost-tipped. Light: it keeps a warm golden glow at its heart, which blooms into a glowing flower spike like a candle flame.',
  palette: { base: '#C8E0D8', second: '#6B837A', accent: '#F4C23E', extra: '#F7FBFF' },
  typeCueSlot: 'base',
  shapeCues: {
    ice: 'pale frosted-mint furred leaves with white frost tips',
    light: 'a glowing gold bud (stage 1) and a tall glowing golden flower spike (stage 2)',
  },
  hook: 'the rosette of silver-furred mitten leaves, two of them held out as hands',
  anchors: [
    'frosted-mint furred mitten leaves with a thumb lobe and a white frost tip',
    'dark sage-grey leaf undersides and rim, and root feet with rootlets',
    'a stout furred body under the rosette, with the face on the body',
    'golden glow at the crown',
  ],
  eyes: 'round, gentle eyes with a sage-grey iris, on the furred body under the rosette',
  stages: [
    {
      formId: formId('mittenbud'),
      name: 'Mittenbud',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ice', 'light'],
      change:
        'base: a stout furred body with the face, crowned by a rosette of furred leaves (dark sage undersides, silver tips), two mitten leaves held out as hands, root feet and a small glowing gold bud on top',
      anatomy: ['roots', 'legs', 'hands'],
    },
    {
      formId: formId('mittenglow'),
      name: 'Mittenglow',
      stage: 2,
      from: formId('mittenbud'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'light'],
      change:
        'grows into a tall, tapering furred body with a skirt of old sage leaves at the hips, and the bud opens into a tall, glowing golden candle spike',
      anatomy: ['roots', 'legs', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Dropod and Stiltsprout (green seedling sprites on root legs); this line is frosted silver-mint with furred mitten leaves and a gold crown, and has a rosette, not a pod.',
    'Archetypes avoided: a walking candle or lantern with a face (the glow is a flower spike growing from a living plant with leaves, roots and a face in its heart); a snow-capped tree creature; a cotton-ball grass sprite.',
  ],
  nameNotes: 'Mitten + bud; mitten + glow (the light flower).',
  alternates: ['Mittensprig', 'Candlefrond'],
  lore: 'Summit walkers follow the Mittenglow lights through the fog; they always stand where the path is safe.',
};
