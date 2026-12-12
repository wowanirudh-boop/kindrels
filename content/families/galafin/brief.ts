import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('galafin'),
  version: 1,
  concept:
    'A starwell pupfish of the desert springs: a deep-bodied little fish whose cobalt scales mirror the night sky in star flecks, with a glowing comet-like tail fin.',
  inspiration: [
    'desert pupfish: tiny, deep-bodied, iridescent blue fish that survive in isolated desert springs',
    'comets and the night sky reflected in a still spring pool',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['desert springs', 'the starwell pools by the fallen star-gate', 'the mountain-fed river'],
  plan: 'swimmer',
  motion: 'swim idle with a tail flick; lunge attack (Galacomet streaks in like a comet)',
  typeLogic:
    'Astra: its scales mirror the stars and its tail fin streams like a comet; white star dots on cobalt. Water: a spring fish with fins and gills.',
  palette: { base: '#2546A8', second: '#A9E6E4', accent: '#F7C843', extra: '#FFFFFF' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'white star-fleck dot clusters on cobalt, a streaming comet tail fin',
    water: 'fins with rays, a deep fish body, long flowing fin curves',
  },
  hook: 'a glowing star-gold comet tail fin streaming behind',
  anchors: [
    'deep cobalt body with white star flecks',
    'pale aqua belly and jaw',
    'shingled scale rows and a gill seam',
  ],
  eyes: 'round, two, large, with gold irises',
  stages: [
    {
      formId: formId('galafin'),
      name: 'Galafin',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['astra', 'water'],
      change: 'base: a chunky deep-bodied pupfish with a short comet tail fin',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('galatail'),
      name: 'Galatail',
      stage: 2,
      from: formId('galafin'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'water'],
      change: 'A developing crest and the emerging markings of Galacomet',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('galacomet'),
      name: 'Galacomet',
      stage: 3,
      from: formId('galatail'),
      cls: 'l',
      scale: 1,
      types: ['astra', 'water'],
      change:
        'a larger, sleek, elongated fish with a longer comet tail fin and a trailing streamer; adds a long rayed starry dorsal sail along the back',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee (round swimmer); keep the deep fish body, scale rows and comet tail as the read.',
    'Archetypes avoided: a flopping orange fish that becomes a sea serpent; a gold-finned goldfish with a horn; a starfish with a gem core.',
  ],
  nameNotes: 'Slot sw-x2-07. Glow + fin; glow + comet. Shared morpheme: "glow".',
  alternates: ['Glowpup', 'Starpup'],
  lore: 'Spring keepers count Glowfins at night: each fleck on their scales is said to match a star overhead.',
};
