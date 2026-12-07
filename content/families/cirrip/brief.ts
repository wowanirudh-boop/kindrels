import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cirrip'),
  version: 2,
  concept:
    'A tern line of the delta winds: a fluffy wind-chick grows into a sleek black-capped tern and then a great frigate-tern that rides the storm fronts on crescent wings.',
  inspiration: [
    'terns and their black caps, red bills and forked tails',
    'frigatebirds gliding for days on long swept wings; cirrus cloud streaks',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 2, regions: ['tidewater', 'canopy'] },
  habitats: ['tidal flats', 'mangrove crowns', 'storm fronts over the delta'],
  plan: 'avian',
  motion: 'bob on the ground; the final hovers on the wind and swoops',
  typeLogic:
    'Air: swept crescent wings and long streamer tail on a white and sky-blue body; the line gets slimmer and longer-winged as it climbs.',
  palette: { base: '#F3F6FA', second: '#8EBFE4', accent: '#262C3A', extra: '#EE6A3A' },
  typeCueSlot: 'base',
  shapeCues: { air: 'swept crescent wings and a forked streamer tail, white and sky blue' },
  hook: 'a forked swallow tail whose two streamers grow longer each stage',
  anchors: [
    'black cap over the eyes',
    'sharp orange-red bill and webbed orange feet',
    'sky-blue wings over a white body',
  ],
  eyes: 'two, dark-irised, just under the black cap at the front of the head: round on the chick, keen on the adults',
  stages: [
    {
      formId: formId('cirrip'),
      name: 'Cirrip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['air'],
      change:
        'base: a downy tern chick standing on thin orange legs, wing stubs raised, fuzzy cap, open begging bill and a short forked tail',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('cirrotern'),
      name: 'Cirrotern',
      stage: 2,
      from: formId('cirrip'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change: 'a sleek standing tern: long folded wings crossing over long tail streamers; sharp cap',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('cirrogust'),
      name: 'Cirrogust',
      stage: 3,
      from: formId('cirrotern'),
      cls: 'l',
      scale: 1,
      types: ['air'],
      change:
        'takes to the air: huge swept crescent wings spread in a glide; streamers twice the body length',
      anatomy: ['beak', 'wings', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the round dark-blue puffin line; this line is slim, white and long-winged with a small bill.',
    'Archetypes avoided: a round blue songbird with cloud wings; a big brown hawk; a pigeon.',
    'The cap stays a cap of feathers, not a hat; the streamers are tail feathers.',
  ],
  nameNotes: 'Cirrus (wispy cloud) + chirp; cirrus + tern; cirrus + gust. Shared sound: "Cirr-".',
  alternates: ['Streamtern', 'Wisptern'],
  lore: 'When the Cirrogusts fly inland in a line, the delta towns tie down their barges.',
};
