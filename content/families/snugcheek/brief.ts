// Catalog slot: ic-x2-04 (forms ic-x2-04-a, ic-x2-04-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('snugcheek'),
  version: 1,
  concept:
    'A granary dormouse: a round ball of cream fur with huge grain-stuffed cheek pouches and a fluffy cinnamon tail curled over its back.',
  inspiration: [
    'hazel and garden dormice curled into a ball for their long winter sleep',
    'hamsters stuffing their cheek pouches, and the grain stores of a farm granary',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['farm plains (granaries and barns)', 'capital wards (bakery cellars and flour mills)'],
  plan: 'round',
  motion: 'bob idle with a slow chew; pounce attack (a rolling tackle)',
  typeLogic:
    'Normal: a plain, homely rodent of barns and mills, built from soft rounds; its power is only how much it can carry.',
  palette: { base: '#EBD6B3', second: '#B5784A', accent: '#E8B347', extra: '#5A3C34' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain rounds and soft wedges: a ball body, round ears, round cheek pouches' },
  hook: 'huge round cheek pouches stuffed with grain, kernels peeking from the mouth',
  anchors: [
    'a fluffy cinnamon tail curled up over the back',
    'round cinnamon-lined ears',
    'big glossy bead eyes over a small pointed snout',
  ],
  eyes: 'bead (large, glossy, dark), two, set high above the pouch; a small dark nose on a pointed snout',
  stages: [
    {
      formId: formId('snugcheek'),
      name: 'Snugcheek',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal'],
      change: 'base: a ball of fur with one bulging cheek pouch, tiny paws and a tail curled over the back',
      anatomy: ['legs', 'tail', 'jaws', 'hands'],
    },
    {
      formId: formId('stashcheek'),
      name: 'Stashcheek',
      stage: 2,
      from: formId('snugcheek'),
      cls: 's',
      scale: 1,
      types: ['normal'],
      change:
        'sits up pear-shaped, paws folded on a full belly; both cheeks bulge past the face and the tail grows as big as the body, arching over it',
      anatomy: ['legs', 'tail', 'jaws', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other round-plan mammals (huge-eared ball bats); keep the cheek pouches and the arched tail as the read.',
    'Archetypes avoided: a small yellow electric rodent with red cheek circles (these cheeks are cream pouches, never coloured discs, and there is no zigzag tail); a round pink balloon singer; a squirrel with an acorn.',
  ],
  nameNotes: 'Snug + cheek; stash (a hidden hoard) + cheek. Shared "-cheek".',
  alternates: ['Grainpouch', 'Hoardle'],
  lore: 'A miller who finds a Stashcheek asleep in the loft is said to lose no grain that winter.',
};
