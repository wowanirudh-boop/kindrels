// Catalog slot: fw-x2-11
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wallowmud'),
  version: 1,
  concept:
    'A giant ancient frog of the estuary mud flats that digs in with spade feet; it grows huge, with horned brows and a back of cracked, sun-baked earth plates.',
  inspiration: [
    'spadefoot toads and the giant horned frogs of the deep past',
    'cracked dry mud on tidal flats at low water',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['the tidal estuary mud flats', 'reed banks'],
  plan: 'hopper',
  motion: 'Wallowmud breathes and pounces; Wallowquake breathes slowly and slams down to shake the ground',
  typeLogic:
    'Terra: it lives buried in mud, digs with horn spades on its heels, and the adult wears the cracked crust of the flats as plates on its back.',
  palette: { base: '#8C8A48', second: '#E6DDB4', accent: '#B5533A', extra: '#45422A' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra:
      'a ridge of clay-red warts that crusts into cracked clay plates on the back; dark horn spades on the heels',
  },
  hook: 'a ridge of big clay-red warts along the back that crusts over into cracked earth plates',
  anchors: [
    'olive mud skin with a pale clay throat and belly',
    'a broad flat head with a wide mouth seam',
    'dark horn spades on the heels of long webbed feet',
  ],
  eyes: 'round on the young frog, stern on the adult; set high on eye bumps, clay irises',
  stages: [
    {
      formId: formId('wallowmud'),
      name: 'Wallowmud',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change: 'base: a broad crouched frog with a ridge of clay-red warts along its back and spade heels',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('wallowbank'),
      name: 'Wallowbank',
      stage: 2,
      from: formId('wallowmud'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change: 'A developing crest and the emerging markings of Wallowquake',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('wallowquake'),
      name: 'Wallowquake',
      stage: 3,
      from: formId('wallowbank'),
      cls: 'l',
      scale: 1,
      types: ['terra'],
      change:
        'grows huge and sits up; the warts crust over into cracked earth plates, and pointed horns rise over the eyes',
      anatomy: ['legs', 'jaws', 'horns'],
      branchNote: 'Suggested condition: level.',
    },
  ],
  lookAlikeWatch: [
    'No roster frog yet; keep it clear of the hopper yardstick by the wide flat head and the brows.',
    'Archetypes avoided: a blue-green frog with a plant bulb on its back; a round pink frog-like blob. No plant, no bulb, no shell; the plates are cracked clay slabs and the colours stay olive and clay red.',
  ],
  nameNotes: 'Wallow (to roll in mud) + mud; wallow + quake.',
  alternates: ['Mudspade', 'Flatquake'],
  lore: 'When the tide is out, the ground of the flats sometimes breathes: a Wallowquake is asleep beneath it.',
};
