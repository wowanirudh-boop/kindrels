// Catalog slot: fj-x3-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('quiddle'),
  version: 1,
  concept:
    'A harbour sea duck that grows from a fluffy down duckling into a storm-riding eider wrapped in its own down.',
  inspiration: [
    'common eider: sloping wedge bill, black flanks, pale green nape',
    'eiderdown quilts and the down-gathering of northern harbour villages',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['Harrowhaven harbour', 'fjords', 'sea cliffs'],
  plan: 'avian',
  motion: 'bobbing waddle; swoop attack',
  typeLogic:
    'Normal: a plain, familiar harbour bird, cream and soft; no element, just weatherproof down and a stubborn waddle.',
  palette: { base: '#EDE6D6', second: '#33313A', accent: '#A8D8A4', extra: '#B8A766' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain round down body and soft wedges (the bill, the tail)' },
  hook: 'a long flat wedge bill that runs straight down a sloping forehead (the eider profile)',
  anchors: ['cream down with tufted edges', 'charcoal cap', 'olive webbed feet with toe seams'],
  eyes: 'gentle on the duckling, oval then stern; dark iris; set high behind the bill base',
  stages: [
    {
      formId: formId('quiddle'),
      name: 'Quiddle',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal'],
      change: 'base: a round down duckling with tufts, a flat bill, a stub wing and big webbed feet',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('quidwaddle'),
      name: 'Quidwaddle',
      stage: 2,
      from: formId('quiddle'),
      cls: 's',
      scale: 1,
      types: ['normal'],
      change:
        'a sturdy, boat-shaped sea duck in adult plumage, with a black flank and a pale green nape, that rides the harbour swell asleep; it keeps the wedge bill',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('quidstorm'),
      name: 'Quidstorm',
      stage: 3,
      from: formId('quidwaddle'),
      cls: 'l',
      scale: 1,
      types: ['normal'],
      change: 'big and braced with layered wings spread; adds a thick insulating down collar',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill (navy puffin with a tall banded beak). Quiddle keeps a long, low, flat bill with no bands and no puffin face; cream and black, never navy.',
    'Archetypes avoided: a yellow headache duck; a blue fighting duck; a leek-carrying duck. No yellow body, no held items, no headache pose.',
  ],
  nameNotes: 'Quiddle (quill + puddle/waddle); Quidwaddle; Quidstorm. Shared root: Quid-.',
  alternates: ['Eiderdown', 'Duvling'],
  lore: 'Harbour folk gather a Quidstorm’s moulted down each spring and say a quilt of it can sleep out a gale.',
};
