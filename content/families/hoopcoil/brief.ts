// Catalog slot: sh-2-49; forms: hoopcoil=sh-2-49-a, hoopmarch=sh-2-49-b, hoopflare=sw-rb-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hoopcoil'),
  version: 1,
  concept:
    'A glossy plum desert millipede that coils into a hoop when threatened; it grows into a long armoured marcher with keeled segment plates, or, under the Starwell night sky, into a pale glowing hoop whose keels shine like a ring of stars.',
  inspiration: [
    'desert millipedes: glossy banded segments, two pairs of legs per segment, coiling defence',
    'flat-backed millipedes with keeled side plates',
    'bioluminescent millipedes and sun-wheel ornaments',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 2, regions: ['starwell', 'fjord'] },
  habitats: ['dune hollows', 'under desert scrub', 'observatory grounds at night (Hoopflare)'],
  plan: 'myriapod',
  motion: 'slither idle with rippling legs; strike attack (Hoopflare rolls)',
  typeLogic:
    'Bug: segments, paired legs and banding. Hoopflare leaves Bug for Light: its pale body glows, its keels shine gold and each ends in a radial star point.',
  palette: { base: '#6B3A5A', second: '#E39A3B', accent: '#F5D77E', extra: '#3A1F33' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'a chain of glossy segments with amber bands and many paired legs, short antennae',
    light: 'gold keels radiating round a pale ring like star points',
  },
  hook: 'the segmented body curled into a hoop',
  anchors: [
    'glossy plum segments with amber rear bands',
    'amber leg pairs',
    'a round head with short clubbed antennae',
  ],
  eyes: 'bead, two, small and dark on the head front; mandibles under them',
  stages: [
    {
      formId: formId('hoopcoil'),
      name: 'Hoopcoil',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug'],
      change: 'base: the rear half curled into a tight hoop, the front half walking with the head raised',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('hoopmarch'),
      name: 'Hoopmarch',
      stage: 2,
      from: formId('hoopcoil'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change:
        'uncoils into a long armoured marcher with keeled side plates on every segment, the tail ending in a single curl',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('hoopflare'),
      name: 'Hoopflare',
      stage: 2,
      from: formId('hoopcoil'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change:
        'pale segments; the body closes into a full upright hoop whose keels glow gold and end in star points',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-01): Hoopcoil levelled up at night within sight of the Starwell observatory lamps.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Sandsift, Duneloop and Starwinder (serpents, coiling): Hoopcoil is segmented with many legs and antennae, never a smooth tube.',
    'Archetypes avoided: a wheel-rolling centipede that is red with yellow; a centipede with a sting tail; a coiled sea serpent.',
    'Hoopflare stays a creature (head, legs, antennae on the ring), never a wheel or a sun badge.',
  ],
  nameNotes: 'Hoop + coil; hoop + march; hoop + flare (a burst of light).',
  alternates: ['Ringpede', 'Coilplum'],
  lore: 'Children in the dunes roll pebbles at a Hoopcoil to watch it curl; old folk say a Hoopflare rolling at night is a star that lost its sky.',
};
