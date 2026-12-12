import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brackhaven'),
  version: 1,
  concept:
    'The guardian of the delta: a colossal sea-cow so old and slow that a mangrove grove, with arching prop-roots and oyster clusters, grows along its back like a living shoreline.',
  inspiration: [
    'dugong: fluked tail, broad paddle flippers, a downturned bristled muzzle disc',
    'mangrove islets with arching prop-roots and oyster-crusted root bases',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['the brackish heart of the delta', 'sea-grass meadows off the stilt towns'],
  plan: 'pinniped',
  motion: 'slow deep breathing; slams with its whole weight',
  typeLogic:
    'Water: a grazing sea mammal that shapes the delta channels as it moves; the grove on its back shelters fish and birds.',
  palette: { base: '#3E8C86', second: '#D3E8DA', accent: '#5DAE4B', extra: '#7A5A44' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'long curved body ending in a whale-like fluke, broad paddle flippers, sea-teal colour',
  },
  hook: 'a mangrove grove on its back: arching prop-roots, a leafy crown and oyster clusters',
  anchors: [
    'sea-teal hide with a pale belly',
    'downturned bristled muzzle disc with tusk tips',
    'crescent fluke and broad paddle flippers with nails',
  ],
  eyes: 'gentle and small, set high on the head (wise, patient)',
  stages: [
    {
      formId: formId('brackbud'),
      name: 'Brackbud',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['water'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'jaws', 'tail', 'roots'],
    },
    {
      formId: formId('havensprig'),
      name: 'Brackveil',
      stage: 2,
      from: formId('brackbud'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'A developing crest and the emerging markings of Brackhaven',
      anatomy: ['fins', 'jaws', 'tail', 'roots'],
    },
    {
      formId: formId('brackhaven'),
      name: 'Brackhaven',
      stage: 3,
      from: formId('havensprig'),
      cls: 'colossal',
      scale: 1,
      types: ['water'],
      change: 'legendary final form: a colossal sea-cow carrying a mangrove grove on its back',
      anatomy: ['fins', 'jaws', 'tail', 'roots'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee and Spirewhal (whales with a tusk or ice spire) stay round and blue; Brackhaven is a low teal sea-cow with a muzzle disc and a grove.',
    'Archetypes avoided: a giant turtle carrying an island; a seal with a ball on its nose; a dragon whale with a tree.',
    'The grove grows from the hide through roots; it is never a basket or a saddle.',
  ],
  nameNotes: 'Brack (brackish water) + haven (a sheltering harbour).',
  alternates: ['Groveback', 'Mangrovine'],
  lore: 'Delta folk say the channels move because Brackhaven turned in its sleep; the stilt towns float their lanterns to thank it.',
};
