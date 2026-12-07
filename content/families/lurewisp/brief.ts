// Catalog slot: sh-3-50
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lurewisp'),
  version: 1,
  concept:
    'A moorland sundew sprite whose sticky red leaf-hairs hold drops of ghost-light; travellers follow the glow into the bog.',
  inspiration: [
    'round-leaved sundew: rosettes of red glandular hairs, each tipped with a sticky dew drop',
    'will-o-the-wisp lights over peat bogs at dusk',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 2, regions: ['starwell', 'fjord'] },
  habitats: ['Fjord Isles peat moors', 'Starwell night bogs'],
  plan: 'plant',
  motion:
    'sways on its root foot and lashes with its dew-tipped leaves; Lurewraith drifts with its hood bowed',
  typeLogic:
    'Grass: a rooted rosette of leaves with a pale belly. Ghost: the dew drops glow a cold mint light and the lower stem frays into a wisp as the line grows.',
  palette: { base: '#5E9A3E', second: '#E2EDB6', accent: '#A6F2E2', extra: '#C4473F' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'a rosette of round spoon leaves with midribs, rooted on red rootlets',
    ghost: 'cold glowing dew beads and a frayed, trailing wisp of a stem',
  },
  hook: 'red sundew hairs fanning from the leaf rosette, each tipped with a glowing dew bead; more beads each stage',
  anchors: [
    'moss-green leaves with pale lime bellies',
    'sundew-red hairs and rootlets',
    'mint ghost-light dew beads',
  ],
  eyes: 'gentle and glossy with a mint iris, set in a round face in the middle of the rosette',
  stages: [
    {
      formId: formId('lurewisp'),
      name: 'Lurewisp',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass', 'ghost'],
      change:
        'base: a round rosette face on a short stem, a crown of five dew-tipped hairs, two spoon-leaf hands',
      anatomy: ['roots', 'tentacles', 'hands'],
    },
    {
      formId: formId('luremire'),
      name: 'Luremire',
      stage: 2,
      from: formId('lurewisp'),
      cls: 's',
      scale: 1,
      types: ['grass', 'ghost'],
      change:
        'grows a tall stem and reaches out one long sticky lure leaf that dangles a big glowing bead; the crown becomes a fan of seven hairs',
      anatomy: ['roots', 'tentacles', 'hands'],
    },
    {
      formId: formId('lurewraith'),
      name: 'Lurewraith',
      stage: 3,
      from: formId('luremire'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'ghost'],
      change:
        'a hooded wraith: the rosette leaves curl into a hood over the face, two long lure leaves hang like lantern arms and the stem frays into a ghostly wisp over its roots',
      anatomy: ['roots', 'tentacles', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dropod line (seedling on root legs); Lurewisp keeps red hairs and dew beads and never walks on root legs.',
    'Archetypes avoided: a flytrap with a toothed jaw mouth; a bulb plant with a flower on its back; a ghost lantern with a flame.',
    'The hook is the dew-tipped hairs, never jaws: the face stays gentle.',
  ],
  nameNotes: 'Lure + wisp; lure + mire (bog); lure + wraith. Shared sound: "lure" for the luring dew lights.',
  alternates: ['Dewlure', 'Bogglimmer'],
  lore: 'Moor walkers carry a sprig of heather to wave at a Lurewraith; it bows its hood and lets them pass.',
};
