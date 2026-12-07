// Catalog slot: sh-3-12; forms: jotquoll=sh-3-12-a, jotstalk=sh-3-12-b, jothowler=sh-3-12-c
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jotquoll'),
  version: 2,
  concept:
    'A spotted quoll of the night dunes whose dark violet coat is jotted with pale spots in the shapes of constellations; it dens in rock crevices and grows ochre stone plates along its shoulders.',
  inspiration: [
    'spotted-tailed quoll: a slender marsupial hunter with a white-spotted coat, pink nose and long tail',
    'star charts: dots joined into figures across a dark sky',
    'rock dens and desert crevices where quolls shelter by day',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
    tier: 8,
    regions: [
      'tidewater',
      'terrace',
      'starwell',
      'fjord',
      'canopy',
      'sky-shelf',
      'iron-capital',
      'first-wilds',
    ],
  },
  habitats: ['rock-crevice burrows under meteor fields', 'den burrows below the observatory', 'night dunes'],
  plan: 'quadruped',
  motion: 'breathes with its ears flicking; pounces forward',
  typeLogic:
    'Astra for the constellation spots on its night-violet coat and its nightly howl at the stars; Terra for a rock-den hunter whose final grows ochre stone plates on its shoulders.',
  palette: { base: '#5A4E86', second: '#E6D2A8', accent: '#B67C3C', extra: '#EEE8FF' },
  typeCueSlot: 'base',
  shapeCues: {
    astra:
      'pale star spots scattered over a night-violet coat and tail; a pale tail tip; the final howls skyward',
    terra:
      "sand-coloured paws with ochre digging claws; angular ochre stone plates along the final's shoulders",
  },
  hook: 'a night-violet quoll speckled with pale star spots, with a long bushy tail',
  anchors: [
    'night-violet fur with pale star spots, also on the tail',
    'sand muzzle, belly and paws; dark nose',
    'rounded upright ears with sand inner ears',
    'long bushy tail with a pale tip',
  ],
  eyes: 'round, dark and large (a night hunter), set above the tapering snout',
  stages: [
    {
      formId: formId('jotquoll'),
      name: 'Jotquoll',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra', 'terra'],
      change:
        'base: a young quoll sitting up on its haunches, one forepaw lifted, tail curled round its feet',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('jotstalk'),
      name: 'Jotstalk',
      stage: 2,
      from: formId('jotquoll'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'terra'],
      change:
        'down on all fours in a long, low stalk: head low and forward, one forepaw lifted mid-step, the tail arched high over its back like a question mark',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('jothowler'),
      name: 'Jothowler',
      stage: 3,
      from: formId('jotstalk'),
      cls: 'l',
      scale: 1,
      types: ['astra', 'terra'],
      change:
        'stands tall on straight forelegs with a high, hunched chest, a row of angular ochre stone plates along its shoulders, and its head thrown back to howl at the sky',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Hailcub is a clawed digger; Jotquoll is slender, long-tailed and violet with star spots.',
    'Archetypes avoided: a fox with a star on its forehead; a wolf howling at the moon with a crescent mark. The spots are scattered, not a single emblem, and the plates are on the shoulders, not a mane.',
    'Not a mole, armadillo, pangolin or pika: the kept star-nosed mole is Chasmole.',
  ],
  nameNotes: 'Jot (a dot; the star spots) + quoll; jot + stalk; jot + howler. Shared morpheme: "jot-".',
  alternates: ['Jotstalker', 'Hushquoll'],
  lore: 'Star-watchers say no two Jothowlers wear the same constellation, and that each howls only at its own.',
};
