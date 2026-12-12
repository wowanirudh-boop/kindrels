import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-11 (forms: sh-2-11-a = fieldbore, sh-2-11-b = fieldtusk), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fieldbore'),
  version: 1,
  concept:
    'A terrace-tilling hog-badger that ploughs the soft terrace soil with a long shovel snout and huge digging claws; it grows plough-curved tusks.',
  inspiration: [
    'hog badger: a badger with a long, pig-like snout and striped face',
    'aardvark digging claws',
    'ox ploughs turning terrace soil',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 3, regions: ['terrace', 'canopy', 'iron-capital'] },
  habitats: ['terraced fields', 'orchard banks', 'allotments by the city walls'],
  plan: 'quadruped',
  motion: 'breathe idle with a snuffling snout; lunge attack (Fieldtusk ploughs forward)',
  typeLogic:
    'Terra: it lives with its snout in the soil, digging and ploughing; low, flat-bottomed and earth-coloured.',
  palette: { base: '#B8693A', second: '#F0DEC4', accent: '#4A3428', extra: '#E9A07A' },
  typeCueSlot: 'base',
  shapeCues: {
    terra: 'a low, flat-bottomed mound of a body in rust-ochre, with dark loam legs and a bristle ridge',
  },
  hook: 'a long shovel snout with a pink disc nose, above huge cream digging claws',
  anchors: [
    'cream face stripe from the snout tip over the eye',
    'dark loam legs and bristle ridge',
    'small bead eyes and small round ears',
  ],
  eyes: 'bead (small, a digger that trusts its nose), set high and back from the snout',
  stages: [
    {
      formId: formId('fieldbore'),
      name: 'Fieldbore',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change: 'base: a compact hog-badger with a long shovel snout, a short bristle ridge and big fore-claws',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('fieldtunnel'),
      name: 'Fieldtunnel',
      stage: 2,
      from: formId('fieldbore'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change: 'A developing crest and the emerging markings of Fieldtusk',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('fieldtusk'),
      name: 'Fieldtusk',
      stage: 3,
      from: formId('fieldtunnel'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change:
        'heavier, with a high shoulder hump; two forward plough-curved tusks; soil clods caught in a longer bristle ridge',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other quadrupeds; the shovel snout with a disc nose and the badger stripe set it apart.',
    'Archetypes avoided: a plain tusked boar; a blue anteater with a flame tongue; a mole with drill claws on a round head.',
    'The tusks curve forward like a plough share, never back like a boar; the badger stripe and claws stay the anchors.',
  ],
  nameNotes: 'Field + bore (to dig); field + tusk. Shared root: field (the terrace field it tills).',
  alternates: ['Tillsnout', 'Ploughbadger'],
  lore: 'Terrace farmers leave a Fieldbore one row unplanted; in return it turns the whole hillside by spring.',
};
