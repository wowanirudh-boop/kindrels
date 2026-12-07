// Catalog slot: ic-x2-04 (forms ic-x2-04-a, ic-x2-04-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('snugcheek'),
  version: 2,
  concept:
    'A granary dormouse: a round ball of cream fur with huge taut grain-stuffed cheek pouches, paws pressed to them, and a dense bushy cinnamon tail.',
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
  palette: { base: '#EBD6B3', second: '#B5784A', accent: '#E8B347', extra: '#FBF3E4' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain rounds and soft wedges: a ball body, round ears, round cheek pouches' },
  hook: 'huge taut cheek pouches stuffed with grain, a seam where they stretch from the face, kernels at the lip and forepaws pressed to them',
  anchors: [
    'a dense bushy cinnamon tail with tufted edges',
    'small rounded cinnamon-lined ears set low, a pale belly, toed hind feet',
    'large glossy dark bead eyes over a blunt snout with a cinnamon nose pad',
  ],
  eyes: 'bead (large, glossy, dark), two, set above the pouch; a blunt short snout with a cinnamon nose pad',
  stages: [
    {
      formId: formId('snugcheek'),
      name: 'Snugcheek',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal'],
      change:
        'base: a ball of fur with one huge taut cheek pouch, forepaws pressed to it, and a bushy tail raised behind',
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
        'sits up pear-shaped; both cheeks bulge past the face, and the tail grows as long as the body and wraps round its feet like a blanket',
      anatomy: ['legs', 'tail', 'jaws', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other round-plan mammals (huge-eared ball bats); keep the taut cheek pouches and the wrapped tail as the read.',
    'Archetypes avoided: a small yellow electric rodent with red cheek circles (these cheeks are cream pouches, never coloured discs, and there is no zigzag tail); a round pink balloon singer; a squirrel with an acorn.',
  ],
  nameNotes: 'Snug + cheek; stash (a hidden hoard) + cheek. Shared "-cheek".',
  alternates: ['Grainpouch', 'Hoardle'],
  lore: 'A miller who finds a Stashcheek asleep in the loft is said to lose no grain that winter.',
};
