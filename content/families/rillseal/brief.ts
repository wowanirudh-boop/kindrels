// Catalog slot: sk-x1-04 (sk-x1-04)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rillseal'),
  version: 1,
  concept:
    'A teal fur seal that hauls itself up the gravity waterfall; its long fore flippers run out into soft ribbon fins that curl like breaking water.',
  inspiration: [
    'fur seals hauling out on rocks, chest raised on long fore flippers',
    'ribbon streamers and rills of water running down a cliff face',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the gravity waterfall', 'spray pools under the falling islands'],
  plan: 'pinniped',
  motion: 'slow breathe with a flipper-fringe sway; slam attack (a flipper slap)',
  typeLogic: 'Water: a seal of the falling water; fins, drops and long ribbon curves.',
  palette: { base: '#4FA3B0', second: '#E6F3EF', accent: '#1F5C78', extra: '#A6E4EA' },
  typeCueSlot: 'base',
  shapeCues: { water: 'a wave-curl ribbon fin, a ray-finned crest, droplet spots and long flipper curves' },
  hook: 'long fore flippers whose digits run out into a pale ribbon fin curling like a breaking wave',
  anchors: [
    'a ray-finned crest down the back of the neck',
    'deep blue droplet spots',
    'a pale muzzle and chest',
  ],
  eyes: 'round with deep blue irises (bright, playful); a pale muzzle with a dark nose and a smile',
  stages: [
    {
      formId: formId('rillpup'),
      name: 'Rillpup',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['water'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('riverwhisk'),
      name: 'Riverwhisk',
      stage: 2,
      from: formId('rillpup'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'A developing crest and the emerging markings of Rillseal',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('rillseal'),
      name: 'Rillseal',
      stage: 3,
      from: formId('riverwhisk'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'single form: chest raised on planted fore flippers, hind flippers fanned flat on the ground, head turned up the waterfall',
      anatomy: ['fins', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee and Spirewhal are the other sea mammals; Rillseal has fur, a neck crest and ribbon flippers, and no tusk.',
    'Archetypes avoided: a white seal with a horn; a sea lion balancing a ball; a mermaid-tailed seal.',
    'The ribbon is flipper skin growing from the digits, never worn; it curls like water, not ice.',
  ],
  nameNotes: 'Rill (a small stream running down) + seal.',
  alternates: ['Rillfin', 'Cascaseal'],
  lore: 'Rillseals race each other up the gravity waterfall and slide back down on their bellies.',
};
