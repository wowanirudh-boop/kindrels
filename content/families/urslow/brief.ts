// Catalog slot: sh-2-04 (sh-2-04-a, sh-2-04-b, sk-rb-05)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('urslow'),
  version: 1,
  concept:
    'A slow, wide-eyed night loris with pale constellation dot-clusters in its indigo fur; it holds its banded tail curled in a ring like an orbit and moves as slowly as the stars turn.',
  inspiration: [
    'slow lorises: huge night eyes in dark rings, a pale nose stripe, grasping hands',
    'star charts and orreries (rings, orbits and dot constellations)',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 4,
    regions: ['tidewater', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'Sky Shelf island undersides at night',
    'Tidewater mangrove canopy',
    'Iron Capital observatory rafters',
    'First Wilds night forest',
  ],
  plan: 'biped',
  motion: 'a slow sway idle; strikes with a grasping hand (Ursabrawl slams with its fists)',
  typeLogic:
    'Astra: a night watcher whose fur carries the constellations and whose ringed tail is held as an orbit. The fighting branch puts the slow grip into its fists: broad shoulders and heavy banded fists.',
  palette: { base: '#3D3F7A', second: '#E4DDF2', accent: '#F0CF6A', extra: '#1E1C3A' },
  typeCueSlot: 'second',
  shapeCues: {
    astra:
      'a banded tail held in a full ring (an orbit), pale dot-clusters joined like constellations, round eyes in dark rings',
    fighting: 'trapezoid shoulders and two huge banded fists held up in a guard',
  },
  hook: 'a banded tail held curled in a ring behind it, like an orbit',
  anchors: [
    'indigo fur with pale constellation dots',
    'huge round eyes in near-black rings with a pale nose stripe',
    'pale grasping hands',
  ],
  eyes: 'round and very large (a night animal), each set in a near-black ring that runs up towards the ear; a pale stripe between them down to the small muzzle',
  stages: [
    {
      formId: formId('urslow'),
      name: 'Urslow',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra'],
      change:
        'base: a round sitting loris with a big head and huge ringed eyes, hands clasped in front, the banded tail curled in a ring behind',
      anatomy: ['legs', 'hands', 'tail'],
    },
    {
      formId: formId('ursamble'),
      name: 'Ursamble',
      stage: 2,
      from: formId('urslow'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change: 'A developing crest and the emerging markings of Ursorbit',
      anatomy: ['legs', 'hands', 'tail'],
    },
    {
      formId: formId('ursorbit'),
      name: 'Ursorbit',
      stage: 3,
      from: formId('ursamble'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change:
        'stands tall and slender, one long arm raised; the tail ring is lifted behind its shoulders and three pebble moons ride on it',
      anatomy: ['legs', 'hands', 'tail'],
    },
    {
      formId: formId('ursabrawl'),
      name: 'Ursabrawl',
      stage: 3,
      from: formId('ursamble'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change:
        'hunches forward on broad trapezoid shoulders with two huge banded fists raised; the tail ring is wound tight behind the hip',
      anatomy: ['legs', 'hands', 'tail'],
      branchNote: 'Suggested condition: evolves after winning battles on the Sky Shelf gondola platforms.',
    },
  ],
  lookAlikeWatch: [
    'Not a ringed lemur or a raccoon: indigo fur, no muzzle mask band, a single ring-held tail.',
    'Ursabrawl has no gloves, wraps or straps: its fists are natural fur with pale bands.',
    'Archetypes avoided: a big-eared psychic primate with a spoon; a fighting monkey with a topknot; a sleepy bear cub.',
  ],
  nameNotes: 'Urs- (bear, the Great Bear constellation) + slow; + orbit; + brawl.',
  alternates: ['Ursidot', 'Ursolune', 'Urswatch'],
  lore: 'Sky Shelf herders say an Urslow turns one finger-width a night, so it always faces the same star.',
};
