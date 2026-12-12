import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gritfluff'),
  version: 2,
  concept:
    'A dune sandgrouse: the chick is a round ball of sand-gold down speckled like gravel that squats flat on the ground; the adult is a plump horizontal ground bird with long pointed wings, a long pin tail and a dark belly band, whose belly feathers soak up water to carry home across the dunes.',
  inspiration: [
    'desert sandgrouse, whose males soak their belly feathers at waterholes and fly the water back to the chicks',
    'sandgrouse chicks, gravel-patterned balls of down that freeze flat on open ground',
    'a canteen wrapped in felt and carried across the desert',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the dune sea', 'gravel plains by the waterholes'],
  plan: 'round',
  motion: 'bob idle (pecking at seeds); pounce attack (Gritgrouse beats its wings and slams in low)',
  typeLogic:
    'Terra: a ground bird that nests, freezes and dust-bathes on bare sand, a flat-bottomed ochre mound speckled like gravel. Normal: a plain, everyday desert bird with no elemental power.',
  palette: { base: '#E0A82E', second: '#4A2E22', accent: '#7C93A8', extra: '#F5ECD2' },
  typeCueSlot: 'base',
  shapeCues: {
    terra: 'a flat-bottomed ochre mound speckled like gravel, squatting on the sand',
    normal: 'plain round down and soft wedge wings',
  },
  hook: 'stage 1: stubby downy wing nubs held out from a gravel-speckled down ball; stage 2: long pointed wings and a needle pin tail over a dark belly band',
  anchors: [
    'sand-gold body speckled in dark umber',
    'a short stout grey beak and a cream face',
    'tiny feathered legs with short toes',
  ],
  eyes: 'round, two, dark and bright, set high on the cream face',
  stages: [
    {
      formId: formId('gritfluff'),
      name: 'Gritfluff',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'normal'],
      change: 'base: a round flat-bottomed down chick squatting on stubby legs, downy wing nubs held out',
      anatomy: ['legs', 'beak', 'wings'],
    },
    {
      formId: formId('gritruff'),
      name: 'Gritmantle',
      stage: 2,
      from: formId('gritfluff'),
      cls: 's',
      scale: 1,
      types: ['terra', 'normal'],
      change: 'A developing crest and the emerging markings of Gritgrouse',
      anatomy: ['legs', 'beak', 'wings'],
    },
    {
      formId: formId('gritgrouse'),
      name: 'Gritgrouse',
      stage: 3,
      from: formId('gritruff'),
      cls: 's',
      scale: 1,
      types: ['terra', 'normal'],
      change:
        'the ball stretches into a long horizontal bird: one long pointed wing raised half-open, a needle pin tail swept up behind and a dark belly band of water-soaked feathers',
      anatomy: ['legs', 'beak', 'wings', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: round chicks and puffed birds (Nightgape, Gnawchick); keep the gravel speckle, flat base and stubby wing nubs as the read.',
    'Archetypes avoided: a round yellow chick with a tuft; a plain brown pigeon.',
  ],
  nameNotes:
    'Slot sw-x2-03. Grit (gravel, sand) + fluff (down); grit + grouse. Shared morpheme: "grit". Renamed from Gleamole when the concept changed from a golden mole to a sandgrouse.',
  alternates: ['Gravlet', 'Grainfluff'],
  lore: 'Gritgrouse fly to the waterholes at dawn and walk home with their bellies soaked, so a chick that hears wingbeats runs to drink.',
};
