// Catalog slot: sh-1-09 (sh-1-09)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ridgetusk'),
  version: 1,
  concept:
    'A wild boar wrestler: huge trapezoid shoulders, upturned tusks, and forelegs caked in dried mud plates from wallowing, braced to shove rivals off the island edge.',
  inspiration: [
    'wild boar (bristle mane, wedge head, upturned tusks, wallowing)',
    'sumo and belt wrestlers (low braced stance, shoulder-first shoves)',
    'cracked dried mud on wallow banks',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 6,
    regions: ['tidewater', 'terrace', 'fjord', 'canopy', 'sky-shelf', 'iron-capital'],
  },
  habitats: ['mud wallows on Sky Shelf meadow islands', 'river banks', 'forest edges'],
  plan: 'ungulate',
  motion: 'breathes heavily with a shoulder roll; lunges shoulder-first',
  typeLogic:
    'Terra: it wallows and wears the mud as armour, so flat-bottomed mud slabs cake its forelegs. Fighting: a shoving wrestler with trapezoid shoulders and a braced stance.',
  palette: { base: '#6B4A3A', second: '#D2A288', accent: '#B98A52', extra: '#F2E8D2' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra: 'flat-bottomed slabs of dried mud stacked down the forelegs and over the shoulder',
    fighting: 'broad trapezoid shoulders, a low braced stance, big hooves',
  },
  hook: 'forelegs and shoulder caked in ochre mud plates under a huge trapezoid shoulder hump; upturned ivory tusks',
  anchors: [
    'bristle mane along the shoulder hump',
    'wedge head with a pink-tan snout disc',
    'dark umber bristle coat',
  ],
  eyes: 'keen (narrowed, determined), two, high on the wedge of the head',
  stages: [
    {
      formId: formId('ridgepig'),
      name: 'Ridgepig',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['terra', 'fighting'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('cliffsnout'),
      name: 'Cliffsnout',
      stage: 2,
      from: formId('ridgepig'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'fighting'],
      change: 'A developing crest and the emerging markings of Ridgetusk',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('ridgetusk'),
      name: 'Ridgetusk',
      stage: 3,
      from: formId('cliffsnout'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'fighting'],
      change: 'single form: a braced boar wrestler with mud-plated forelegs and upturned tusks',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other dark hoofed brawlers; keep the mud plates and the shoulder hump as the reads.',
    'Archetypes avoided: an ice-age woolly pig; a flaming boar; a pig with a belt or wrestling mask.',
    'No worn gear: the mud is caked on, never a bracer or a belt.',
  ],
  nameNotes: 'Under (it shoves from below) + tusk. Single form.',
  alternates: ['Umbertusk', 'Underhog'],
  lore: 'Two Undertusks will shove for a whole afternoon, and the loser goes to wallow and comes back thicker.',
};
