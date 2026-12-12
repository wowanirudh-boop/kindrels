import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('drumspade'),
  version: 3,
  concept:
    'A mole cricket of the terrace paddies: a tan velvet digger with huge spade-shaped forelegs that tunnels through paddy banks and sings from its burrow; the adult carries a living turf of rice shoots on its domed shield.',
  inspiration: [
    'mole crickets, with their velvet bodies, toothed spade forelegs and burrow songs on warm paddy nights',
    'rice seedlings and the turf that grows on the earthen banks between terrace paddies',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['earthen banks between flooded terrace paddies', 'soft turf at the foot of terrace walls'],
  plan: 'insect',
  motion: 'low bob idle, the spades flexing; pounce attack (Drumsward lunges and rakes with both spades)',
  typeLogic:
    'Terra: it lives in tunnels, digs with toothed spade forelegs, and wears the tan velvet of the paddy banks under a dark shield. Grass: rice seedlings snag on the nymph as it digs, and the adult shield carries a living turf of rice shoots.',
  palette: { base: '#C9935A', second: '#F3E2BE', accent: '#3E2618', extra: '#86D23C' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra: 'huge dark toothed spade forelegs, a dark soil-coloured shield, a digging stance',
    grass: 'rice seedlings on the nymph; a turf of rice shoots on the adult shield',
  },
  hook: 'huge dark spade forelegs, flat shovels widening to a pale worn edge with four blunt digging teeth each, held out in front of a velvet body',
  anchors: [
    'light warm-tan velvet body and pale belly against a near-black domed pronotum shield and spades',
    'oversized dark spade forelegs: flat shovels widening to a pale worn edge with blunt teeth',
    'big round tan head with a pale face plate behind the eyes, short antennae and pale mouthparts, held clear in front of the dark shield',
    'big bright-green rice shoots: two broad seedlings on the nymph, a clean tuft of three on the adult shield',
  ],
  eyes: 'round dark eyes, two, high on the big head; Drumsward has stern eyes',
  stages: [
    {
      formId: formId('drumspade'),
      name: 'Drumspade',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'base: a squat wingless nymph crouched low and digging, two huge spades thrust out in front, scooping the ground, two rice seedlings caught on its back',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('drumdig'),
      name: 'Drumdig',
      stage: 2,
      from: formId('drumspade'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'grass'],
      change: 'A developing crest and the emerging markings of Drumsward',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('drumsward'),
      name: 'Drumsward',
      stage: 3,
      from: formId('drumdig'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'long adult: rears up at its burrow mouth to sing, both spades lifted, short wings raised in a V over its back, a domed shield grows a turf of rice shoots, two long cerci behind',
      anatomy: ['legs', 'claws', 'wings', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Fifecada (a teal singing cicada) and Clodskip; keep the brown velvet, the spades and the domed shield as the read; its raised wings are short, opaque and tan, never wide glassy wings. Loamsnout (a gopher) is the other paddy-bank digger: Drumspade has six jointed legs, antennae and cerci, no fur face or incisors.',
    'Archetypes avoided: a dung beetle rolling a mud ball; a mole with big paws; a beetle with a garden on its back.',
    'Six jointed legs, antennae, cerci and a segmented abdomen keep it an insect; the shoots grow from soil on its back, never from its face.',
  ],
  nameNotes:
    'Drum (it sings from its burrow, which works like a drum) + spade (its forelegs); drum + sward (the turf on its shield). Shared morpheme: "drum".',
  alternates: ['Drumdelve', 'Spadechirr'],
  lore: 'On warm paddy nights a Drumsward sings from the bank, and the whole terrace hums with it.',
};
