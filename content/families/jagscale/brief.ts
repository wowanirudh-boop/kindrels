// Catalog slot: sh-2-27; forms: jagscale=sh-2-27-a, jagbastion=sh-2-27-b, jagsurge=sw-rb-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jagscale'),
  version: 1,
  concept:
    'A girdled lizard whose scales grow as iron-edged rings set with rock spikes; inland it hardens into a walking fortress, while on the Starwell fog coast it takes to the surf and its crest learns to spark.',
  inspiration: [
    'armadillo girdled lizard: spiny scale rings round the tail, a spiked crown at the back of the head',
    'riveted iron gates and bevelled fortress plates',
    'marine iguana: blunt snout, salt-crusted skin, a tall serrated back crest, a flattened swimming tail',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
    tier: 4,
    regions: ['tidewater', 'starwell', 'fjord', 'sky-shelf'],
  },
  habitats: ['rock outcrops of the dunes', 'canyon walls', 'the Starwell fog coast (Jagsurge)'],
  plan: 'saurian',
  motion: 'breathe idle with a tail flick; lunge attack (Jagbastion slams; Jagsurge strikes)',
  typeLogic:
    'Metal: each scale ring is edged in iron, bevelled and straight-edged. Rock: angular stone spikes stand on every ring. Jagsurge trades both for the sea: Water from the surf it swims in, Electric from the static its zigzag crest builds in the salt spray.',
  palette: { base: '#6F7F8F', second: '#D3D8DE', accent: '#C99858', extra: '#3E4654' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'straight-edged iron rings round the tail and bevelled plates with rim lines',
    water: 'a flattened fin-crested swimming tail and long curved spray-blue body',
    electric: 'a zigzag crest along the spine with yellow spark tips',
  },
  hook: 'a spiked, iron-ringed girdle tail raised over the back',
  anchors: [
    'steel blue-grey hide with a pale belly',
    'ringed tail (rings on every form)',
    'a crown of rear-pointing spikes behind the eyes',
  ],
  eyes: 'keen, two, amber irises, set forward on a wedge head; mouth a long jaw seam',
  stages: [
    {
      formId: formId('jagscale'),
      name: 'Jagscale',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal', 'rock'],
      change: 'base: a low girdled lizard with a raised spiky ringed tail, back spines and a spiked crown',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('jagcrest'),
      name: 'Jagcrest',
      stage: 2,
      from: formId('jagscale'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'rock'],
      change: 'A developing crest and the emerging markings of Jagbastion',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('jagbastion'),
      name: 'Jagbastion',
      stage: 3,
      from: formId('jagcrest'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'rock'],
      change:
        'stands high on thick legs; the back becomes a row of bevelled iron plates like a fortress wall; the tail rings grow into heavy spiked collars',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('jagsurge'),
      name: 'Jagsurge',
      stage: 3,
      from: formId('jagcrest'),
      cls: 'm',
      scale: 1,
      types: ['water', 'electric'],
      change:
        'a long low swimmer: the back spines join into a tall zigzag crest with spark tips, the tail flattens into a finned oar, the snout blunts',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-04): Jagscale levelled up while swimming on the Starwell fog coast during a storm.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand (low sandstone lizard with a glass tube): Jagscale has no growth on its back, only spines and rings, and is steel blue-grey.',
    'Archetypes avoided: an orange fire lizard with a flame on its tail; a rock-armoured tank dinosaur; a sea serpent.',
    'Jagsurge keeps four sprawling legs and a lizard head: never a fish or an eel.',
  ],
  nameNotes:
    'Jag (a sharp point) + scale; bastion (a fortress wall); surge (a sea swell, an electric surge).',
  alternates: ['Ringjag', 'Girdlet'],
  lore: 'Dune scouts say a Jagscale biting its own tail is a ring no hawk can open.',
};
