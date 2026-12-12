import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bloomote'),
  version: 2,
  concept:
    'A moon jellyfish that drifts through the reed fog above the water; the glowing five-petal star on its coral bell looks like a dreaming eye and lulls whatever watches it.',
  inspiration: [
    'the moon jellyfish: a clear saucer bell, four horseshoe gonad rings, frilled oral arms, a fringe of fine tentacles',
    'the drifting reed fog of the delta at dawn',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['reed mazes in fog', 'the delta mouth at slack tide', 'Lantern Market canals at night'],
  plan: 'floater',
  motion: 'hover idle with a slow bell pulse; swoop attack (it glides in and wraps its oral arms)',
  typeLogic:
    'Psychic: the five-petal star on the bell glows like an eye-ring and sends watchers into a waking dream; a pink-violet floater built from circles and symmetry.',
  palette: { base: '#D9A6E0', second: '#7B4A9E', accent: '#FF5FA8', extra: '#F7E9FA' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic:
      'a bold five-petal magenta star round a cream core on a low flower-cup bell; circles and arcs in coral and magenta',
  },
  hook: 'a bold five-petal magenta star glowing on a low coral flower-cup bell, like a dreaming eye-ring',
  anchors: [
    'a low coral-rose flower-cup bell with pointed petal lappets and a cream rim',
    'five separate pale-peach ribbon arms',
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
        'base: a small round dome bell hanging upright, with three short stubby frilled oral arms and four tentacle stubs',
      anatomy: ['floating', 'noLegs', 'tentacles'],
    },
    {
      formId: formId('bloomdust'),
      name: 'Bloomdust',
      stage: 2,
      from: formId('bloomote'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change: 'A developing crest and the emerging markings of Bloomjelly',
      anatomy: ['floating', 'noLegs', 'tentacles'],
    },
    {
      formId: formId('bloomjelly'),
      name: 'Bloomjelly',
      stage: 3,
      from: formId('bloomdust'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change:
        'the bell flattens into a much wider moon-jelly saucer, tilted in a gliding pulse; four long ruffled oral arms stream back and down behind it, ringed by a wider fringe of trailing tentacles',
      anatomy: ['floating', 'noLegs', 'tentacles'],
    },
  ],
  lookAlikeWatch: [
    'Not a blob: the bell always has a scalloped rim, a ring on top and distinct frilled arms and tentacles below.',
    'Archetypes avoided: a blue jellyfish with red gems on its head; a floating balloon ghost with a string; a pink round balloon singer.',
    'Roster: other floaters are wisps or cloth; this one is a bell with oral arms.',
  ],
  nameNotes:
    'Bloom (the petal star and flower-cup bell) + mote (a drifting speck); bloom + jelly. Shared morpheme "bloom".',
  alternates: ['Moonbloom', 'Clovejel'],
  lore: 'Reed cutters who stare too long at a Bloomjelly wake up on the bank at noon with a full basket and no memory of cutting.',
};
