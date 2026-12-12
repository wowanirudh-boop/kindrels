// Catalog slot: sw-x1-03; forms: hourshell=sw-x1-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hourshell'),
  version: 1,
  concept:
    'A sun-clock tortoise of the sun-clock pillars: its gold dome is a living sundial, with hour seams radiating from a tall slanted dorsal spine whose shadow tells the time, and a rim of pointed hour scutes.',
  inspiration: [
    'desert and spur-thighed tortoises (high domed shells, scaly elephant legs, hooked beaks)',
    'sundials: a slanted gnomon over radiating hour lines',
    'sail-backed reptiles (the spine as a living fin)',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the sun-clock pillars', 'sunny ledges of the Starwell plateau'],
  plan: 'shelled',
  motion: 'slow breathe idle; slam attack',
  typeLogic:
    'Light: it basks all day and stores sunlight in its shell; the hour seams and the pale pointed rim scutes are radial star points, and the spine glows at noon.',
  palette: { base: '#E2B33C', second: '#7E5532', accent: '#FFF2C2', extra: '#5A3A22' },
  typeCueSlot: 'accent',
  shapeCues: {
    light:
      'pale radial star points around the shell rim, hour seams radiating from the spine, a glowing spine edge',
  },
  hook: 'a tall slanted gnomon spine rising from a gold sundial dome',
  anchors: [
    'gold domed shell with radiating hour seams',
    'pale pointed rim scutes',
    'umber scaly skin and a hooked beak',
  ],
  eyes: 'gentle, two, with a calm low lid; set in the front third of the head',
  stages: [
    {
      formId: formId('tickling'),
      name: 'Tickwhirl',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['light'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['shell', 'legs', 'beak', 'tail', 'claws'],
    },
    {
      formId: formId('dialback'),
      name: 'Dialback',
      stage: 2,
      from: formId('tickling'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change: 'A developing crest and the emerging markings of Hourshell',
      anatomy: ['shell', 'legs', 'beak', 'tail', 'claws'],
    },
    {
      formId: formId('hourshell'),
      name: 'Hourshell',
      stage: 3,
      from: formId('dialback'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change: 'single form: a domed tortoise whose shell is a sundial with a gnomon spine',
      anatomy: ['shell', 'legs', 'beak', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: no cannons, spouts or tree on the back; the only thing on the shell is one fin-like spine of the shell itself.',
    'Not an object with a face: the shell has living scute seams, the tortoise has a neck, beak, scaly clawed legs and a tail.',
    'Curlguard (pilot) is a round armoured biped; Hourshell is a four-legged low tortoise.',
  ],
  nameNotes: 'Hour (sundial) + shell.',
  alternates: ['Dialback', 'Noonshell'],
  lore: 'Pilgrims at the sun-clock pillars set their days by the shadow of an Hourshell asleep on the steps.',
};
