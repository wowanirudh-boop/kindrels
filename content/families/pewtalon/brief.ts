import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pewtalon'),
  version: 1,
  concept:
    'A lab legendary of the Ascendancy: a great crested eagle that nests on gondola pylons, its primaries grown into bevelled steel blades, a double crest of steel blade feathers ringed in brass, a heavy hooked beak with a brass cere, grapnel talons and a banded steel tail.',
  inspiration: [
    'harpy eagles (a double crest, a dark chest band, massive legs and talons)',
    'gondola pylons with cable fittings and grappling hooks',
    'pewter and brass fittings of the wind lifts',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['gondola pylons between islands', "the Ascendancy's forced-evolution labs"],
  plan: 'avian',
  motion: 'upright bob with the raised wing flexing; swoop attack, talons first',
  typeLogic:
    'Metal: the forced-evolution labs turned its flight feathers to bevelled steel and its crest to steel blades ringed in brass at their bases; straight edges, rings and bevels everywhere a feather would be soft.',
  palette: { base: '#8C9BAA', second: '#ECEFF2', accent: '#C9A040', extra: '#36404E' },
  typeCueSlot: 'base',
  shapeCues: {
    metal:
      'straight-edged bevelled steel blade primaries and crest feathers, brass rings at the crest bases, a banded steel tail',
  },
  hook: 'one wing raised in a fan of bevelled steel blades, and a double crest of steel blade feathers ringed in brass',
  anchors: [
    'steel grey-blue plumage with a white chest and a dark slate chest band',
    'brass grapnel talons, brass cere and brass crest rings',
    'feathered thighs',
    'a big dark hooked raptor beak under a heavy brow ridge',
  ],
  eyes: 'keen, brass irises under a heavy brow ridge that slopes towards the beak, set close behind the cere',
  stages: [
    {
      formId: formId('pewpeep'),
      name: 'Pewpeep',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['metal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('steepleclaw'),
      name: 'Steepleclaw',
      stage: 2,
      from: formId('pewpeep'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change: 'A developing crest and the emerging markings of Pewtalon',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('pewtalon'),
      name: 'Pewtalon',
      stage: 3,
      from: formId('steepleclaw'),
      cls: 'xl',
      scale: 1,
      types: ['metal'],
      change:
        'single form: an upright eagle with one steel-bladed wing raised, a double crest of steel blades ringed in brass, a hooked beak with a cere, and grapnel talons',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Pallidew (a pale wader with radiant plumes) and Prismoth (a ring over the head) - Pewtalon has no ring over its head: its crest is steel blade feathers, and it is steel-grey, upright and hook-beaked.',
    'Archetypes avoided: a red-and-steel armoured bird with razor wings on a lean body; a bald-headed eagle in patriotic colours.',
  ],
  nameNotes: 'Pewter + talon. Pronounced PEW-tal-on.',
  alternates: ['Pylonyx', 'Pulleyhawk', 'Pinionvane'],
  lore: 'Gondola crews tie a brass ring to the first pylon of a new line; if it is gone by morning, a Pewtalon has accepted the line and will guard it.',
};
