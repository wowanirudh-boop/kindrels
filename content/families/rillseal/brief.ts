// Catalog slot: sk-x1-04 (sk-x1-04)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rillseal'),
  version: 1,
  concept:
    'A teal fur seal that hauls itself up the gravity waterfall; its long fore flippers trail ribbon fringes that catch the falling water.',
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
  shapeCues: { water: 'fins, droplet spots and long ribbon curves trailing from the flippers' },
  hook: 'long fore flippers trailing a fringe of pale water ribbons',
  anchors: [
    'a ray-finned crest down the back of the neck',
    'deep blue droplet spots',
    'a pale muzzle and chest',
  ],
  eyes: 'round with deep blue irises (bright, playful); a pale muzzle with a dark nose and a smile',
  stages: [
    {
      formId: formId('rillseal'),
      name: 'Rillseal',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'single form: chest raised high on one planted flipper, head turned up the waterfall',
      anatomy: ['fins', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee and Spirewhal are the other sea mammals; Rillseal has fur, a neck crest and ribbon flippers, and no tusk.',
    'Archetypes avoided: a white seal with a horn; a sea lion balancing a ball; a mermaid-tailed seal.',
    'The ribbons grow from the flipper edge as fringed skin, never worn.',
  ],
  nameNotes: 'Rill (a small stream running down) + seal.',
  alternates: ['Rillfin', 'Cascaseal'],
  lore: 'Rillseals race each other up the gravity waterfall and slide back down on their bellies.',
};
