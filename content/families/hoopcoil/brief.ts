// Catalog slot: sh-2-49; forms: hoopcoil=sh-2-49-a, hoopmarch=sh-2-49-b, hoopflare=sw-rb-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hoopcoil'),
  version: 2,
  concept:
    'A flat-backed desert millipede of glossy black-brown rings whose broad square keels each carry a cream warning spot: a short juvenile with taupe keels that lies flat on the sand grows into a long, heavy marcher with rust keels that rears its front third, or, under the Starwell night sky, into a millipede whose keels glow pale gold as it lies in a low U, tail curled up and a radiant gold frill behind its head.',
  inspiration: [
    'flat-backed millipedes: broad keels (side plates) on every ring, two pairs of legs per ring, pale warning spots on a dark back',
    'bioluminescent desert millipedes that glow along their keels at night',
    'a marching column on the move over dunes',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 2, regions: ['starwell', 'fjord'] },
  habitats: ['dune hollows', 'under desert scrub', 'observatory grounds at night (Hoopflare)'],
  plan: 'myriapod',
  motion: 'slither idle with rippling legs; strike attack; Hoopflare arches and pulses its glow',
  typeLogic:
    'Bug: ringed segments with flat keels, many paired legs, short elbowed antennae and cream warning spots. Hoopflare leaves Bug for Light: its keels glow pale gold in a lattice and a radiant gold frill fans behind its head.',
  palette: { base: '#3A2F2A', second: '#D98A3A', accent: '#F1E4C0', extra: '#9A5A34' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'a row of flat square keels on glossy rings, many short amber legs, short elbowed antennae',
    light: 'a lattice of pale gold glowing keels and a radiant gold ray frill behind the head',
  },
  hook: 'broad flat square keels on every ring, each with a pale spot',
  anchors: [
    'glossy black-brown rings with flat keels, cream keel spots',
    'many short amber leg pairs',
    'a round head with short elbowed amber antennae',
  ],
  eyes: 'bead, two, small and dark on the head front; keen on Hoopmarch; glowing on Hoopflare',
  stages: [
    {
      formId: formId('hoopcoil'),
      name: 'Hoopcoil',
      stage: 1,
      cls: 's',
      scale: 0.9,
      types: ['bug'],
      change:
        'base: a short juvenile of few glossy black-brown rings, dusky taupe square keels each with a cream spot, lying flat on the sand with its head held low and its antennae raised',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('hoophelix'),
      name: 'Hoophelix',
      stage: 2,
      from: formId('hoopcoil'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'A developing crest and the emerging markings of Hoopmarch',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('hoopmarch'),
      name: 'Hoopmarch',
      stage: 3,
      from: formId('hoophelix'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change:
        'stretches into a long, heavy armoured marcher; the keels darken to rust on every ring, the front third raised high',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('hoopflare'),
      name: 'Hoopflare',
      stage: 3,
      from: formId('hoophelix'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change:
        'the same black-brown rings, but the keels glow pale gold in a lattice; it lies in a low U with the tail curled up behind and the head raised, a radiant gold frill fanned behind its head',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-01): Hoopcoil levelled up at night within sight of the Starwell observatory lamps.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Sandsift, Duneloop and Starcoil (serpents, coiling): Hoopcoil is segmented with many legs, keels and antennae, never a smooth tube.',
    'Myriapod neighbours: Voltmite (flat acid-green plates edged yellow), Usnipede (leafy lichen keels), Illumite and Palipede (glowing pores on the side): Hoopcoil is black-brown with cream keel spots, and Hoopflare glows along its keels, not in pores.',
    'Archetypes avoided: a purple rolled-up wheel millipede and a purple-and-pink segmented centipede with horn-like antennae. No stage is ever drawn rolled into a wheel or closed into a ring; the colours stay off purple and pink; the antennae are short and elbowed with no knobs.',
  ],
  nameNotes:
    'Hoop + coil: each ring of its body is a hoop of armour, and it lies in loose coils; hoop + march; hoop + flare (its hoops of armour flare with light).',
  alternates: ['Keelpede', 'Ringmarch'],
  lore: 'Children in the dunes follow a Hoopcoil’s cream spots across the sand at dusk; old folk say a line of Hoopflares arching over a dune is the night sky walking home.',
};
