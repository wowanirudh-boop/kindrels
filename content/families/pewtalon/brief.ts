import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pewtalon'),
  version: 1,
  concept:
    'A lab legendary of the Ascendancy: a great crested eagle that nests on gondola pylons, its primaries grown into bevelled steel blades, a brass pulley-ring crest behind its head, grapnel talons and a banded steel tail.',
  inspiration: [
    'harpy eagles (a double crest, a dark chest band, massive legs and talons)',
    'gondola pylons with cable pulley wheels and grappling hooks',
    'pewter and brass fittings of the wind lifts',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['gondola pylons between islands', 'the Ascendancy\'s forced-evolution labs'],
  plan: 'avian',
  motion: 'upright bob with the raised wing flexing; swoop attack, talons first',
  typeLogic:
    'Metal: the forced-evolution labs turned its flight feathers to bevelled steel and its crest to a brass pulley ring; straight edges, rings and bevels everywhere a feather would be soft.',
  palette: { base: '#8C9BAA', second: '#ECEFF2', accent: '#C9A040', extra: '#36404E' },
  typeCueSlot: 'base',
  shapeCues: {
    metal: 'straight-edged bevelled steel blade primaries, a brass pulley ring crest, a banded steel tail',
  },
  hook: 'one wing raised in a fan of bevelled steel blades, under a brass pulley-ring crest',
  anchors: [
    'steel grey-blue plumage with a white chest and a dark slate chest band',
    'brass grapnel talons and brass ring crest',
    'dark hooked beak with a bevel seam',
  ],
  eyes: 'stern, brass irises under a heavy brow line, set close behind the beak',
  stages: [
    {
      formId: formId('pewtalon'),
      name: 'Pewtalon',
      stage: 1,
      cls: 'xl',
      scale: 1,
      types: ['metal'],
      change:
        'single form: an upright eagle with one steel-bladed wing raised, a brass pulley-ring crest and grapnel talons',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Pallidew (a pale wader with radiant plumes) and Prismoth (a ring over the head) - Pewtalon\'s ring stands behind the head as a pulley wheel, and it is steel-grey, upright and hook-beaked.',
    'Archetypes avoided: a red-and-steel armoured bird with razor wings on a lean body; a bald-headed eagle in patriotic colours.',
  ],
  nameNotes: 'Pewter + talon. Pronounced PEW-tal-on.',
  alternates: ['Pylonyx', 'Pulleyhawk', 'Pinionvane'],
  lore: 'Gondola crews tie a brass ring to the first pylon of a new line; if it is gone by morning, a Pewtalon has accepted the line and will guard it.',
};
