import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dolmenhide'),
  version: 1,
  concept:
    'A colossal low wild ox whose hide is tight-fitted polygonal dry-stone masonry with moss in the joints; it built the terrace walls.',
  inspiration: [
    'the wild forest ox (a towering shoulder hump, pale stockings, short thick upcurved horns) and armoured club-tailed dinosaurs',
    'polygonal dry-stone walls whose many-sided blocks fit without mortar, mossed in the seams',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the old wall terraces', 'landslides, which it is said to mend overnight'],
  plan: 'heavy',
  motion: 'slow breathe idle; slam attack (a shouldering charge)',
  typeLogic:
    'Rock: its hide is a fitted wall of many-sided stone blocks, its brow a single lintel stone; moss grows in the joints as on any old wall.',
  palette: { base: '#8C8798', second: '#E2DACA', accent: '#7FAA4E', extra: '#3C3742' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'many-sided fitted stone blocks with tight seams, an angular stepped ridge, a lintel brow',
  },
  hook: 'a hide of tight-fitted many-sided stone blocks rising into a stepped shoulder hump',
  anchors: [
    'a towering shoulder hump sloping to the rump',
    'a broad lowered head under a lintel-stone brow, short thick pale horns',
    'pillar legs in pale stockings on dark hooves',
    'moss tufts in the joints',
  ],
  eyes: 'stern (level, heavy-lidded) under the lintel brow, two',
  stages: [
    {
      formId: formId('cairnlet'),
      name: 'Cairnlet',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['rock'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'horns', 'tail'],
    },
    {
      formId: formId('megalith'),
      name: 'Dolmenguard',
      stage: 2,
      from: formId('cairnlet'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change: 'A developing crest and the emerging markings of Dolmenhide',
      anatomy: ['legs', 'jaws', 'horns', 'tail'],
    },
    {
      formId: formId('dolmenhide'),
      name: 'Dolmenhide',
      stage: 3,
      from: formId('megalith'),
      cls: 'colossal',
      scale: 1,
      types: ['rock'],
      change: 'single form: a colossal masonry-hided ox with its head lowered',
      anatomy: ['legs', 'jaws', 'horns', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Tierback (stepped slate ridge on a woolly ox): Dolmenhide has no wool, no stair; its whole hide is irregular fitted blocks and its head is a broad lowered bull head.',
    'Archetypes avoided: a boulder golem made of round rocks; a rhino with a drill horn; a stone giant of three stacked rocks.',
    'The blocks are its own hide, never a wall it carries; legs, head and tail stay those of a living ox.',
  ],
  nameNotes: 'Dolmen (a standing-stone tomb) + hide. One of the three terrace builders.',
  alternates: ['Wallaurox', 'Ashlarhorn'],
  lore: 'One of the trio of terrace builders: Dolmenhide laid the terrace walls stone by stone from its own shed hide, and old walls are still said to hold a block of it.',
};
