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
    psychic: 'soft drooping plumes crossed by wavy heat-haze shimmer bands, round hypnotic eyes',
  },
  hook: 'soft drooping violet mirage plumes, each crossed by a wavy pale-gold shimmer band, cascading from the wings and tail',
  anchors: [
    'big egg-shaped rose body on a very long thin bare neck, small flat head with a broad flat beak',
    'big round violet eyes',
    'feathered thighs over long bare plum shanks, two-toed feet with a big toe claw',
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
      change:
        'base: a young ratite with a folded wing and a cascade of three soft drooping plumes hanging from the tail',
      anatomy: ['legs', 'tail', 'claws', 'beak'],
    },
    {
      formId: formId('glaretuft'),
      name: 'Glaretuft',
      stage: 2,
      from: formId('glaredown'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'psychic'],
      change: 'A developing crest and the emerging markings of Glarestride',
      anatomy: ['legs', 'tail', 'claws', 'beak'],
    },
    {
      formId: formId('glarestride'),
      name: 'Glarestride',
      stage: 3,
      from: formId('glaretuft'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'psychic'],
      change:
        'mid-stride on heavy clawed legs; the wings half-raise in display and carry plumes too: five soft drooping mirage plumes in all (new: display wing plumes)',
      anatomy: ['legs', 'tail', 'claws', 'beak'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill (upright bird); keep the long neck, two-toed legs and streaming wavy plumes as the read.',
    'Archetypes avoided: a two- or three-headed running bird; a peacock with eye-spotted train; a fire-maned galloping horse.',
    'Single head only; no upright tail fan (turkey/peacock read): the plumes stream backwards and down; never eyespots.',
  ],
  nameNotes:
    'Slot sw-x2-06. Glare (desert glare, a hypnotic stare) + down (soft chick feathers); glare + stride (a long-legged runner). Shared morpheme: "glare".',
  alternates: ['Glarefeather', 'Miragrich'],
  lore: 'Caravans that follow a Glarestride’s plume across the dunes find water, or walk in circles for a day.',
};
