// Catalog slot: ic-x2-09 (forms ic-x2-09-a, ic-x2-09-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('speckshell'),
  version: 1,
  concept:
    'A meteorite tortoise: its shell is dark meteoric iron pocked with ringed thumbprint pits and set with clusters of pale star dots; with age the shell rises into a sphere circled by an orbit ridge.',
  inspiration: [
    'iron meteorites: dark fusion-crusted metal with thumbprint pits (regmaglypts) and an etched crosshatch inside',
    'star tortoises and their high, patterned domed shells',
    'ringed planets and orrery models: a sphere circled by a tilted ring',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'the quarry desert craters south of the capital',
    'old mine spoil heaps, where it digs for iron',
    'the observatory gardens on the capital wards rooftops',
  ],
  plan: 'shelled',
  motion: 'a slow breathing idle; slams down with its shell',
  typeLogic:
    'Astra: a creature of a fallen star. The shell carries the astra cues: clusters of pale dots like constellations and, at the final stage, an orbit ring round a spherical dome.',
  palette: { base: '#3B2F6E', second: '#8E86B8', accent: '#E6E9F5' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra:
      'pale three-dot star clusters and ringed pits on a dark indigo dome; a ring orbiting the spherical shell',
  },
  hook: 'a dark meteoric-iron shell with ringed thumbprint pits and pale star-dot clusters',
  anchors: [
    'deep indigo iron shell with pale-rimmed thumbprint pits',
    'three-dot star clusters in silver-white',
    'dusty lavender skin, silver claws, a sleepy face',
  ],
  eyes: 'sleepy, heavy-lidded, with silver irises; patient and ancient',
  stages: [
    {
      formId: formId('speckshell'),
      name: 'Speckshell',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra'],
      change: 'base: a low, wide domed tortoise with a scalloped iron rim and stumpy legs',
      anatomy: ['shell', 'legs'],
    },
    {
      formId: formId('speckplate'),
      name: 'Speckplate',
      stage: 2,
      from: formId('speckshell'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change: 'A developing crest and the emerging markings of Sphereback',
      anatomy: ['shell', 'legs'],
    },
    {
      formId: formId('sphereback'),
      name: 'Sphereback',
      stage: 3,
      from: formId('speckplate'),
      cls: 'l',
      scale: 1,
      types: ['astra'],
      change:
        'stands tall on pillar legs; the shell rises into a near-sphere circled by a silver orbit-ridge ring',
      anatomy: ['shell', 'legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Starcoil (terra/astra serpent with dot spots) shares the dot cue; Speckshell keeps dots in three-dot clusters on a metal shell.',
    'Archetypes avoided: a tortoise with a tree on its back; a tortoise with cannons in its shell; a magma tortoise with smoking vents.',
    'No planet object riding a turtle: the ring is a ridge of the shell itself, and the head and legs stay those of a real tortoise.',
    'Refined from the assignment: fine crosshatch etching cannot render on the dark iron (interior lines take the outline colour and lint bans strips under 10 units), so the meteorite reads through ringed thumbprint pits, which also carry the astra ring cue.',
  ],
  nameNotes: 'Speck (star specks) + shell; sphere + back.',
  alternates: ['Meteortle', 'Orbishell'],
  lore: 'Miners say every Sphereback fell from the sky as a Speckshell, and that its ring is the path it fell along.',
};
