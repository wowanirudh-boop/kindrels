// Catalog slot: sw-x1-04; forms: jawdash=sw-x1-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jawdash'),
  version: 1,
  concept:
    'A sun-spider of the Starwell dunes that sprints across the sand at noon: a huge two-part jaw of toothed pincers, long hairy feelers held forward like arms, and a banded abdomen.',
  inspiration: [
    'solifuges (sun-spiders, camel spiders): two-part chelicerae, raised pedipalps, sprinting gait',
    'desert sprinters such as tiger beetles and fringe-toed lizards (low, fast, legs splayed)',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the Starwell dune sea', 'shade under the sun-clock pillars at noon'],
  plan: 'arachnid',
  motion: 'quick breathe idle; pounce attack (it rushes and snaps)',
  typeLogic: 'Bug: an arachnid with paired jointed legs, a segmented banded abdomen and toothed jaws.',
  palette: { base: '#C9913F', second: '#5E3B1E', accent: '#F3E0B2', extra: '#9A3B22' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'dark bands across a segmented abdomen, eight jointed legs and two jointed feelers, toothed pincer jaws',
  },
  hook: 'huge two-part pincer jaws thrust forward, red-brown at the tips',
  anchors: [
    'sand-ochre body with dark abdomen bands',
    'pale hair tufts on the feelers',
    'two eyes on a raised tubercle',
  ],
  eyes: 'bead, two, glossy, set close together on a raised tubercle at the front of the head',
  stages: [
    {
      formId: formId('jawdash'),
      name: 'Jawdash',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'single form: a sprinting sun-spider with two-part jaws and raised hairy feelers',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'No stinger and no tail: a sun-spider is not a scorpion; the threat is the jaw.',
    'Not a round web spider: the body is long and low, the head is large, and the feelers are held forward.',
    'Hexember (same batch) is an orange insect larva with sickle jaws; Jawdash is sand-ochre and banded, with eight legs and pincer jaws.',
  ],
  nameNotes: 'Jaw + dash (it sprints).',
  alternates: ['Dunepincer', 'Noonrunner'],
  lore: 'Caravans say a Jawdash runs after their shadows; it is only chasing the shade.',
};
