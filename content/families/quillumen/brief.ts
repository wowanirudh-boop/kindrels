// Catalog slot: fj-leg-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('quillumen'),
  version: 1,
  concept:
    'The ancient lighthouse heron of Beaconholm: a towering heron whose crest of long plumes fans out like a lighthouse lens and carries the light itself.',
  inspiration: [
    'grey heron and great egret, with their stilt legs, S-curved neck, dagger bill and breeding plumes',
    'the ribbed glass lens of a lighthouse lamp room, throwing beams over the sea',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['Beaconholm lighthouse', 'sea cliffs', 'fjords'],
  plan: 'wader',
  motion: 'slow stately bob; strike attack with the dagger bill',
  typeLogic:
    'Light: the light of the Beaconholm lighthouse lives in its plumes; when it leaves, the lighthouse goes dark (the Dark Beacon chapter).',
  palette: { base: '#F1E3B0', second: '#56688A', accent: '#FFC23A', extra: '#2E3A56' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'gold rays radiating between fanned crest plumes like star points, ringed like a lens',
  },
  hook: 'a crest of long plumes fanned like a lighthouse lens, with gold light rays between them',
  anchors: [
    'ivory-gold plumage with a cloak of layered wing feathers',
    'slate stilt legs with scaled shins and long toes',
    'a slate dagger bill with a navy tip',
    'a plume ruff on the lower neck',
  ],
  eyes: 'keen, one visible, gold iris, set just behind the bill',
  stages: [
    {
      formId: formId('quillip'),
      name: 'Quillmote',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['light'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('gleamquill'),
      name: 'Gleamquill',
      stage: 2,
      from: formId('quillip'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change: 'A developing crest and the emerging markings of Quillumen',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('quillumen'),
      name: 'Quillumen',
      stage: 3,
      from: formId('gleamquill'),
      cls: 'colossal',
      scale: 1,
      types: ['light'],
      change: 'single form (legendary): the story anchor of the Fjord Isles',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the fjord puffin with a lighthouse-banded beak and a lamp crest (Beaconbill); Quillumen has no lamp, no bands and a long bill, and its light is in its plumes.',
    'Archetypes avoided: a phoenix with a rainbow tail; a crane with a sun disc; any bird wearing a lamp on its head.',
  ],
  nameNotes: 'Quill (feather) + lumen (light). Legendary: exempt from the family sound rule.',
  alternates: ['Lanternheron', 'Fyrquill'],
  lore: 'When Quillumen leaves its perch, Beaconholm’s lighthouse goes dark, and every keeper on the Isles knows the old heron has gone to look for something.',
};
