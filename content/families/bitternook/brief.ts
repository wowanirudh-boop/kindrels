import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bitternook'),
  version: 1,
  concept:
    'A night heron that waits hunched in the dark nooks of the reed mazes, a slate cap and two long white plumes over a stern red eye; grown, it draws a cloak of long dusk-plum plumes around itself and hunts the channels by moonlight.',
  inspiration: [
    'night herons: stocky and hunched, short neck, black cap and back, white face and belly, long white nape plumes, red eyes, thick dagger bill, pinkish breeding legs',
    'a hooded cloak and the plum colour of the sky just after sunset',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['reed mazes', 'mangrove roosts', 'stilt-town eaves at night'],
  plan: 'wader',
  motion: 'bob idle (a slow head settle); strike attack (a bill stab)',
  typeLogic:
    'Dark: a night hunter with a near-black cap, hooked crescent plumes and a dusk-plum cloak. Air: a heron that flies the channels, wings folded as swept crescents.',
  palette: { base: '#3B4252', second: '#E6E9EF', accent: '#D9343F', extra: '#6A5C8C' },
  typeCueSlot: 'extra',
  shapeCues: {
    dark: 'a near-black cap and back, crescent nape plumes and a cloak of long plum plumes',
    air: 'swept crescent wing feathers folded along the body, layered primaries',
  },
  hook: 'long white nape plumes trailing from a slate cap over a stern red eye',
  anchors: [
    'slate cap, back and wings over a white face and belly',
    'stern red eyes and a thick dark dagger bill',
    'red-pink legs and toes',
  ],
  eyes: 'stern with red irises (a hunter that never blinks); a bill seam',
  stages: [
    {
      formId: formId('bitternook'),
      name: 'Bitternook',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark', 'air'],
      change: 'base: a stocky hunched night heron with two white nape plumes and plum-tipped wing feathers',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('bitterden'),
      name: 'Bitterden',
      stage: 2,
      from: formId('bitternook'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'air'],
      change: 'A developing crest and the emerging markings of Bitternight',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('bitternight'),
      name: 'Bitternight',
      stage: 3,
      from: formId('bitterden'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'air'],
      change:
        'straightens from the hunch to stand upright and tall on longer legs, neck raised, with three longer nape plumes; long slate and dusk-plum plumes grow from the shoulders and drape around it to the knees like a cloak',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    "Roster: Bellowpip (rosy pelican) and Brontegale (storm frigatebird) are the batch's other birds; Bitternook is hunched and slate with white plumes, no pouch and no huge wings.",
    'Archetypes avoided: a crow or raven with a witch-hat crest; a hooded owl-like dark bird; a crane with a red crown.',
  ],
  nameNotes: 'Bittern (a reed heron) + nook (where it hides); bittern + night.',
  alternates: ['Nightwade', 'Duskheron'],
  lore: 'Lamplighters on the Lantern Market barges say a Bitternight on the mast means the fog will lift by dawn.',
};
