// Catalog slot: sw-x1-04; forms: jawdash=sw-x1-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jawdash'),
  version: 2,
  concept:
    'A sand scorpion of the Starwell dunes that dashes across the sand at noon: big red-tipped pincers held forward like jaws, a banded body on low splayed legs and a segmented tail curled high over its back.',
  inspiration: [
    'desert scorpions: swollen pincers, a banded mesosoma, a five-segment tail with a bulb and sting',
    'desert sprinters such as tiger beetles and fringe-toed lizards (low, fast, legs splayed)',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the Starwell dune sea', 'shade under the sun-clock pillars at noon'],
  plan: 'arachnid',
  motion: 'quick breathe idle; pounce attack (it rushes and snaps)',
  typeLogic:
    'Bug: an arachnid with eight jointed, splayed legs, a segmented banded body, pincers and a sting.',
  palette: { base: '#C9913F', second: '#5E3B1E', accent: '#F3E0B2', extra: '#9A3B22' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'dark bands across a segmented body, eight jointed legs with pale knee bands, pincers and a segmented tail',
  },
  hook: 'a segmented tail curled high over the back, ending in a red-brown sting',
  anchors: [
    'sand-ochre body with dark abdomen bands',
    'pale bands at every near knee',
    'red-brown pincer fingers and sting',
  ],
  eyes: 'bead, two, glossy, close together on a raised mound at the front of the head',
  stages: [
    {
      formId: formId('jawpip'),
      name: 'Mandijaw',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['bug'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'claws', 'tail', 'stinger'],
    },
    {
      formId: formId('snapsprint'),
      name: 'Snapsprint',
      stage: 2,
      from: formId('jawpip'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'A developing crest and the emerging markings of Jawdash',
      anatomy: ['legs', 'claws', 'tail', 'stinger'],
    },
    {
      formId: formId('jawdash'),
      name: 'Jawdash',
      stage: 3,
      from: formId('snapsprint'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'single form: a sand scorpion with pincers forward and the tail curled high',
      anatomy: ['legs', 'claws', 'tail', 'stinger'],
    },
  ],
  lookAlikeWatch: [
    'Gnashnip (same region) is the sun-spider with forward jaws and no tail; Jawdash is the scorpion: pincers and a raised sting.',
    'Not a round web spider: the body is long and low, the legs are short and splayed, and the tail rises high.',
    'Hexember (same batch) is an orange insect larva with sickle jaws; Jawdash is sand-ochre and banded, with eight legs and pincer jaws.',
  ],
  nameNotes: 'Jaw + dash (it sprints); the pincers read as its jaws.',
  alternates: ['Dunepincer', 'Noonrunner'],
  lore: 'Caravans say a Jawdash runs after their shadows; it is only chasing the shade.',
};
