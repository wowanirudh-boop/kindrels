import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bloomote'),
  version: 1,
  concept:
    'A moon jellyfish that drifts through the reed fog above the water; the four-leaf ring on its bell glows like a dreaming eye and lulls whatever watches it.',
  inspiration: [
    'the moon jellyfish: a clear saucer bell, a four-leaf gonad ring, frilled oral arms, a fringe of fine tentacles',
    'the drifting reed fog of the delta at dawn',
    'clover and four-petal blossoms',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['reed mazes in fog', 'the delta mouth at slack tide', 'Lantern Market canals at night'],
  plan: 'floater',
  motion: 'hover idle with a slow bell pulse; swoop attack (it glides in and wraps its oral arms)',
  typeLogic:
    'Psychic: the four-leaf ring on the bell glows like an eye-ring and sends watchers into a waking dream; a pink-violet floater built from circles and symmetry.',
  palette: { base: '#D9A6E0', second: '#7B4A9E', accent: '#FF5FA8', extra: '#F7E9FA' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'a symmetric four-leaf ring glowing on a round bell; circles and petals in pink-violet',
  },
  hook: 'a glowing pink four-leaf ring on the lilac bell, like a dreaming eye-ring',
  anchors: [
    'a scalloped lilac bell with a pale rim',
    'deep-violet frilled oral arms trailing back',
    'a small sleepy face low on the front of the bell',
  ],
  eyes: 'sleepy (dreaming), two, low on the bell front just above the rim; a tiny mouth line',
  stages: [
    {
      formId: formId('bloomote'),
      name: 'Bloomote',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['psychic'],
      change:
        'base: a broad saucer bell with two short frilled oral arms and a short fringe of tentacle stubs',
      anatomy: ['floating', 'noLegs', 'tentacles'],
    },
    {
      formId: formId('bloomjelly'),
      name: 'Bloomjelly',
      stage: 2,
      from: formId('bloomote'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change:
        'the bell domes up and the oral arms grow into long ruffled curtains; adds long trailing tentacles that stream back as it drifts',
      anatomy: ['floating', 'noLegs', 'tentacles'],
    },
  ],
  lookAlikeWatch: [
    'Not a blob: the bell always has a scalloped rim, a ring on top and distinct frilled arms and tentacles below.',
    'Archetypes avoided: a blue jellyfish with red gems on its head; a floating balloon ghost with a string; a pink round balloon singer.',
    'Roster: other floaters are wisps or cloth; this one is a bell with oral arms.',
  ],
  nameNotes: 'Bloom (the four-leaf ring) + mote (a drifting speck); bloom + jelly. Shared morpheme "bloom".',
  alternates: ['Moonbloom', 'Clovejel'],
  lore: 'Reed cutters who stare too long at a Bloomjelly wake up on the bank at noon with a full basket and no memory of cutting.',
};
