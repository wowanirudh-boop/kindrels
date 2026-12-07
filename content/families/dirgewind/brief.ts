import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dirgewind'),
  version: 1,
  concept:
    'A huge bearded vulture that never nests: a rust-breasted wanderer of the high winds whose wing tips are torn into trailing streamers.',
  inspiration: [
    'the bearded vulture: rust-dyed breast and feathered legs, slate wings, a long wedge tail, black bristle beard, red eye ring',
    'prayer-flag streamers and wind-torn banners on high mountain passes',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the high pass and the cliffs above the terraces', 'never twice in the same place'],
  plan: 'avian',
  motion: 'slow bob idle with the streamers stirring; swoop attack',
  typeLogic:
    'Air: a soaring bird whose long pointed wings trail wind-torn streamers of pale sky feathers; it rides the mountain wind and is never seen landing twice.',
  palette: { base: '#D9783F', second: '#3E4552', accent: '#CFE6EE', extra: '#D8352E' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'long pointed raised wings, wind-torn pale streamers trailing from the wing tips, a long wedge tail',
  },
  hook: 'long slate wings raised high, their tips torn into trailing pale wind streamers',
  anchors: [
    'rust-orange breast, head and feathered legs',
    'black bristle beard under a hooked grey beak and a black mask through the eye',
    'red eye ring',
    'a very long ragged wedge tail',
  ],
  eyes: 'keen (sharp, level gaze), two, each set in a red eye ring inside a black mask stripe',
  stages: [
    {
      formId: formId('dirgewind'),
      name: 'Dirgewind',
      stage: 1,
      cls: 'xl',
      scale: 1,
      types: ['air'],
      change: 'single form: a standing bearded vulture with raised streamer-tipped wings',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill (another standing bird); Dirgewind is lean, rust and slate, wings raised, no banded bill.',
    'Archetypes avoided: a bald-headed vulture with a bone collar; a giant thunderbird with lightning wings; a flame-winged phoenix.',
    'The streamers are torn feathers, never cloth: no knots, no flags, nothing worn.',
  ],
  nameNotes: 'Dirge (a lament sung in the wind) + wind. Legendaries need no shared family sound.',
  alternates: ['Ruststreamer', 'Galebeard'],
  lore: 'The wanderer: Dirgewind is not one of the terrace builders and keeps no home; it crosses the region with the seasons, and herders read the weather from where its streamers point.',
};
