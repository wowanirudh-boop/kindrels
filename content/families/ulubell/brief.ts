// Catalog slot: sh-2-03 (sh-2-03-a, sh-2-03-b, sk-rb-04)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ulubell'),
  version: 1,
  concept:
    'A sky jelly that drifts through the shattered island ruins: a frosted lavender bell with ringed eyes and glowing ring organs inside, ruffled oral arms and tentacles that taper into ghostly wisps.',
  inspiration: [
    'moon jellies and their four ring-shaped organs seen through the bell',
    'frosted glass bells and lanterns left in ruined towers',
    'drifting will-o-the-wisp lights',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 3,
    regions: ['sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['Sky Shelf shattered island ruins', 'Iron Capital old bell towers', 'First Wilds misty hollows'],
  plan: 'tentacled',
  motion:
    'Ulubell and Ulushroud pulse and drift (hover) and lash with their tentacles; Ulucairn sways on its cairn',
  typeLogic:
    'Psychic: it reads thoughts through the rose rings around its eyes and the ring organs in its bell (circles, symmetry). Ghost: it drifts without feet and its tentacles fade into curling wisps. The terra branch settles on a rubble cairn: ochre stone (its second colour becomes #B39A72) grows as plates on its bell and its tentacles root into the ground.',
  palette: { base: '#B9A7E0', second: '#EEE8FA', accent: '#D86AB4', extra: '#6A5A9E' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'rose rings around both eyes and three ring organs inside the round bell; a symmetric bell',
    ghost: 'no feet; long tentacles tapering into curled wisps',
    terra: 'a flat-bottomed cairn mound of stacked ochre stones, with flat stone plates on the bell',
  },
  hook: 'a frosted bell with rose eye-rings, trailing tentacles that curl into wisps',
  anchors: [
    'lavender bell with a scalloped frost-white rim of lobes',
    'rose rings around the eyes and ring organs in the bell',
    'ruffled frost-white oral arms under the bell',
  ],
  eyes: 'oval, set low on the front of the bell, each inside a rose ring; no mouth on the bell (the mouth is between the oral arms)',
  stages: [
    {
      formId: formId('ulubell'),
      name: 'Ulubell',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic', 'ghost'],
      change:
        'base: a round upright bell with eight rim lobes, two ruffled oral arms and four tentacles hanging in curled wisps',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('ulushroud'),
      name: 'Ulushroud',
      stage: 2,
      from: formId('ulubell'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'ghost'],
      change:
        'leans forward into a drift; the bell grows tall and its rim lobes lengthen into a hanging shroud veil; the tentacles stream far behind in long wisps',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('ulucairn'),
      name: 'Ulucairn',
      stage: 2,
      from: formId('ulubell'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'ghost'],
      change:
        'settles on a rubble cairn: the bell sinks half into a flat-bottomed mound of stacked stones, flat stone plates grow on its crown and the tentacles root into the ground',
      anatomy: ['tentacles', 'noLegs', 'roots'],
      branchNote:
        'Suggested condition: evolves when it rests among the fallen ruin stones of Sky Shelf at night.',
    },
  ],
  lookAlikeWatch: [
    'Must stay a living jelly: a real bell with rim lobes, oral arms and tapering tentacles, never a bell-shaped object or a lamp with a face.',
    'No crown, frill collar or hat-like cap; no grin on the bell.',
    'Archetypes avoided: a blue jellyfish with red crystal orbs; a floating purple gas ghost with a grin; a squid-like dark creature.',
  ],
  nameNotes: 'Ulu- (a hooting drift sound) + bell; + shroud; + cairn (a stone heap).',
  alternates: ['Ulubloom', 'Uluwisp', 'Ulumantle'],
  lore: 'In the ruin towers an Ulubell answers a struck bell with a ring of light; the old keepers said it hears the thoughts of the lost.',
};
