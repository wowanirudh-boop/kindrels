// Catalog slot: sh-2-03 (sh-2-03-a, sh-2-03-b, sk-rb-04)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ulubell'),
  version: 4,
  concept:
    "A sky jelly that drifts through the shattered island ruins: a tall flared lavender bell with ringed eye spots on its rim, glowing ring organs inside and a deep violet inner bell showing through the open rim, ruffled oral arms and tentacles that stream back into ghostly wisps; grown, it becomes a lion's-mane jelly with a curtain of hair-fine tentacles, or settles on the island soil, its bell crusted with soil and stones and its tentacles spread like roots.",
  inspiration: [
    'moon jellies and their four ring-shaped organs seen through the bell',
    "lion's mane jellies: a wide lobed saucer bell over a dense curtain of hair-fine tentacles",
    'the small sense organs (with eye spots) that jellies carry in the notches of the bell rim',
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
    'Ulubell and Ulushroud pulse and drift (hover) and lash with their tentacles; Ulufrond sways its heavy bell and slams it down',
  typeLogic:
    'Psychic: it reads thoughts through the rose rings around its eyes and the ring organs in its bell (circles, symmetry). Ghost: it drifts without feet and its tentacles fade into curling wisps. The terra branch comes down onto the island soil: its flared bell grows a jagged crust of soil with set stones (ochre #B39A72, its extra colour), its tentacles spread over the ground like roots and pebbles catch in its oral arms.',
  palette: {
    base: '#B9A7E0',
    second: '#EEE8FA',
    accent: '#D86AB4',
    extra: '#6A5A9E',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic:
      'rose rings around both rim eye spots and the ring organs inside the round bell; a symmetric bell',
    ghost: 'no feet; long tentacles tapering into curled wisps',
    terra:
      'a jagged ochre soil crust with set stones round the skirt of the bell, tentacles spread over the ground like roots, pebbles caught in the oral arms',
  },
  hook: 'a flared bell with rose eye-rings and a dark inner rim, trailing tentacles that curl into wisps',
  anchors: [
    'lavender bell with a scalloped frost-white rim of lobes',
    'rose rings around the rim eye spots and ring organs in the bell',
    'ruffled frost-white oral arms under the bell',
  ],
  eyes: 'small bead eye spots set wide apart in notches of the bell rim, each inside a rose ring (the rim sense organs of a jelly); no mouth on the bell (the mouth is between the oral arms); never a cute face on the bell',
  stages: [
    {
      formId: formId('ulubell'),
      name: 'Ulubell',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic', 'ghost'],
      change:
        'base: a tall flared bell leaning forward as it drifts, eight rim lobes over a deep violet inner rim, two ruffled oral arms and five tentacles streaming back in curled wisps',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('uluchime'),
      name: 'Uluchime',
      stage: 2,
      from: formId('ulubell'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'ghost'],
      change: 'A developing crest and the emerging markings of Ulushroud',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('ulushroud'),
      name: 'Ulushroud',
      stage: 3,
      from: formId('uluchime'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'ghost'],
      change:
        "grows into a lion's-mane jelly: the bell flattens into a wide saucer with deep rim lobes, and a dense curtain of hair-fine tentacles in locks streams down and back as it drifts, each lock curling into a wisp",
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('ulufrond'),
      name: 'Ulufrond',
      stage: 3,
      from: formId('uluchime'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'ghost'],
      change:
        'comes down and stands on the soil: the flared bell grows big and heavy, its skirt caked in a jagged ochre soil crust with set stones; the tentacles spread over the ground like gripping roots, each tip still curling into a wisp, and the frilled oral arms hang to the ground with pebbles caught in them (a grounded bell, wide at the base)',
      anatomy: ['tentacles', 'noLegs', 'roots'],
      branchNote:
        'Suggested condition: evolves when it rests on the bare soil among the fallen ruin stones of Sky Shelf at night.',
    },
  ],
  lookAlikeWatch: [
    'Must stay a living jelly: a real bell with rim lobes, oral arms and tapering tentacles, never a bell-shaped object or a lamp with a face. Ulufrond carries no stacked cairn: only a soil crust with set stones on its skirt and loose pebbles in its oral arms.',
    'Ulufrond must not read as coral, an anemone or a potted plant: keep the standing bell with rim eyes and ring organs, the frilled oral arms and the curled wisp tips.',
    'Not Bloomote: that is a round, pink-lilac dome hanging its arms straight down; Ulubell is a tall flared bell with a dark inner rim, leaning and streaming its tentacles back.',
    'No crown, frill collar or hat-like cap; no grin on the bell.',
    'Archetypes avoided: a blue jellyfish with red crystal orbs; a floating purple gas ghost with a grin; a squid-like dark creature.',
  ],
  nameNotes:
    'Ulu- (a hooting drift sound) + bell; + shroud; + cairn (a stone heap; for the stones set in its soil crust and the pebbles it gathers).',
  alternates: ['Ulubloom', 'Uluwisp', 'Ulumantle'],
  lore: 'In the ruin towers an Ulubell answers a struck bell with a ring of light; the old keepers said it hears the thoughts of the lost.',
};
