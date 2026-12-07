// Catalog slot: sh-2-03 (sh-2-03-a, sh-2-03-b, sk-rb-04)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ulubell'),
  version: 2,
  concept:
    'A sky jelly that drifts through the shattered island ruins: a frosted lavender bell with ringed eyes and glowing ring organs inside, ruffled oral arms and tentacles that taper into ghostly wisps.',
  inspiration: [
    'moon jellies and their four ring-shaped organs seen through the bell',
    'frosted glass bells and lanterns left in ruined towers',
    'drifting will-o-the-wisp lights',
    'upside-down jellies that settle bell-down on the bottom and raise their frilled oral arms upward',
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
    'Ulubell and Ulushroud pulse and drift (hover) and lash with their tentacles; Ulucairn sways its raised fronds and slams them down',
  typeLogic:
    'Psychic: it reads thoughts through the rose rings around its eyes and the ring organs in its bell (circles, symmetry). Ghost: it drifts without feet and its tentacles fade into curling wisps. The terra branch settles bell-down onto the island soil: its rim lobes grip the ground like feet, and pebbles and soil grains (ochre #B39A72, its extra colour) catch in its raised oral arms.',
  palette: { base: '#B9A7E0', second: '#EEE8FA', accent: '#D86AB4', extra: '#6A5A9E' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'rose rings around both eyes and three ring organs inside the round bell; a symmetric bell',
    ghost: 'no feet; long tentacles tapering into curled wisps',
    terra:
      'a bell flattened on the soil like a pad, rim lobes gripping the ground, ochre pebbles caught in the fronds',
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
        'turns upside down and settles on the soil: the bell flattens into a wide pad on the ground with its rim lobes pressed out like gripping feet; the oral arms rise upward as wavy lavender fronds with frost frills, curling tips and pebbles caught in them (a ground-dwelling, upward-reaching silhouette)',
      anatomy: ['tentacles', 'noLegs', 'roots'],
      branchNote:
        'Suggested condition: evolves when it rests on the bare soil among the fallen ruin stones of Sky Shelf at night.',
    },
  ],
  lookAlikeWatch: [
    'Must stay a living jelly: a real bell with rim lobes, oral arms and tapering tentacles, never a bell-shaped object or a lamp with a face. Ulucairn carries no cairn or stacked stones: only loose pebbles held in its fronds.',
    'Ulucairn must not read as coral, antlers or a potted plant: keep the pad-bell with eyes and ring organs, the wavy frilled arms and the curled wisp tips.',
    'No crown, frill collar or hat-like cap; no grin on the bell.',
    'Archetypes avoided: a blue jellyfish with red crystal orbs; a floating purple gas ghost with a grin; a squid-like dark creature.',
  ],
  nameNotes:
    'Ulu- (a hooting drift sound) + bell; + shroud; + cairn (a stone heap; kept for the pebbles it gathers in its fronds).',
  alternates: ['Ulubloom', 'Uluwisp', 'Ulumantle'],
  lore: 'In the ruin towers an Ulubell answers a struck bell with a ring of light; the old keepers said it hears the thoughts of the lost.',
};
