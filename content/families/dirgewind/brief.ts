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
  motion: 'hover idle (a slow soaring glide with the streamers stirring); swoop attack',
  typeLogic:
    'Air: a soaring bird whose long pointed wings trail wind-torn streamers of pale sky feathers; it rides the mountain wind and is never seen landing twice.',
  palette: { base: '#D9783F', second: '#3E4552', accent: '#EFE7D4', extra: '#D8352E' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'vast spread gliding wings with fingered primaries, wind-torn pale feather streamers trailing from the wing edges',
  },
  hook: 'vast slate wings spread in a glide, their trailing edges torn into long flowing pale streamers',
  anchors: [
    'rust-orange breast and neck, a pale cream head, talons tucked under the belly',
    'black bristle beard under a hooked slate beak and a black mask through the eye',
    'red eyes (the eye ring) in a black mask',
    'a very long ragged wedge tail',
  ],
  eyes: 'keen (sharp, level gaze), two, with red irises standing for the eye ring, inside a black mask stripe on a pale head',
  stages: [
    {
      formId: formId('keening'),
      name: 'Dirgequill',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['air'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
    {
      formId: formId('gustdirge'),
      name: 'Gustdirge',
      stage: 2,
      from: formId('keening'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change: 'A developing crest and the emerging markings of Dirgewind',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
    {
      formId: formId('dirgewind'),
      name: 'Dirgewind',
      stage: 3,
      from: formId('gustdirge'),
      cls: 'xl',
      scale: 1,
      types: ['air'],
      change: 'single form: a bearded vulture soaring with both wings spread wide, streamers trailing',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill and Puffwick (standing birds); Dirgewind is always shown soaring, rust and slate, wings spread.',
    'Archetypes avoided: a bald-headed vulture with a bone collar; a giant thunderbird with lightning wings; a flame-winged phoenix.',
    'The streamers are torn feathers, never cloth: no knots, no flags, nothing worn.',
  ],
  nameNotes: 'Dirge (a lament sung in the wind) + wind. Legendaries need no shared family sound.',
  alternates: ['Ruststreamer', 'Galebeard'],
  lore: 'The wanderer: Dirgewind is not one of the terrace builders and keeps no home; it crosses the region with the seasons, and herders read the weather from where its streamers point.',
};
