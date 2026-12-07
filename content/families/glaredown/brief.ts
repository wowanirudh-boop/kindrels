import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('glaredown'),
  version: 1,
  concept:
    'A mirage ostrich of the dunes: a powerful two-legged runner with a long neck, big hypnotic eyes and a plume of shimmering feathers that bend the air like heat haze.',
  inspiration: [
    'ostriches and other ratites: long neck, strong two-toed legs, soft display plumes',
    'desert mirages: heat shimmer that bends the horizon into wavy bands',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the dune sea', 'the savanna steppe', 'the salt lake shimmer'],
  plan: 'theropod',
  motion: 'breathe idle with a slow neck sway; lunge attack (a running kick)',
  typeLogic:
    'Normal: a plain, sturdy desert bird. Psychic: its plume bends light into mirages and its circled eyes hypnotise; violet-magenta in the plumes and irises.',
  palette: { base: '#D58FAE', second: '#4E2346', accent: '#B03CC8', extra: '#F3DE9C' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain rounded feathered body, soft wedges',
    psychic: 'symmetrical rippling plume fan with circle-banded shimmer, round hypnotic eyes',
  },
  hook: 'a raised fan of violet mirage plumes banded with pale-gold shimmer',
  anchors: [
    'long rose neck and small round head',
    'big round violet eyes',
    'strong plum legs with two-toed clawed feet',
  ],
  eyes: 'wide (big, round, hypnotic), two, violet-magenta irises',
  stages: [
    {
      formId: formId('glaredown'),
      name: 'Glaredown',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'psychic'],
      change: 'base: a downy young ratite with a big head, short neck and a small three-plume fan',
      anatomy: ['legs', 'tail', 'claws', 'beak'],
    },
    {
      formId: formId('glarestride'),
      name: 'Glarestride',
      stage: 2,
      from: formId('glaredown'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'psychic'],
      change:
        'tall and striding on heavy clawed legs, a long neck; the plume grows into a wide fan of iridescent mirage plumes',
      anatomy: ['legs', 'tail', 'claws', 'beak'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill (upright bird); keep the long neck, two-toed legs and plume fan as the read.',
    'Archetypes avoided: a two- or three-headed running bird; a peacock with eye-spotted train; a fire-maned galloping horse.',
    'Single head only; the plumes carry wavy shimmer bands, never eyespots.',
  ],
  nameNotes:
    'Slot sw-x2-06. Glare (desert glare, a hypnotic stare) + down (soft chick feathers); glare + stride (a long-legged runner). Shared morpheme: "glare".',
  alternates: ['Glarefeather', 'Miragrich'],
  lore: 'Caravans that follow a Glarestride’s plume across the dunes find water, or walk in circles for a day.',
};
