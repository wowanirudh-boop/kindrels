// Catalog slot: fw-leg-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('vastmaul'),
  version: 1,
  concept:
    'One of the three elders, the elder of strength: a giant ground-sloth titan with shaggy rust-red fur and a massive hunched body, walking on the scarred knuckles of huge forearms that carry three great hooked claws.',
  inspiration: [
    'giant ground sloths of the ice age, and knuckle-walking great apes',
    'old prize-fighters: scarred knuckles and a hunched, guarded stance',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['the giant-tree forest', 'the primeval glacier edge'],
  plan: 'heavy',
  motion: 'a slow heavy breathe; slam attack, rising on its hind legs and bringing both fists down',
  typeLogic:
    'Fighting: the elder of strength, all forearm and fist, its knuckle pads scarred from ages of contests; it fights with fists and folded claws rather than any element.',
  palette: { base: '#A4453A', second: '#5A3530', accent: '#EFE2C4', extra: '#E9A383' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting:
      'oversized forearms on knuckle pads with three great bone claws folded back, a hunched guarded stance',
  },
  hook: 'huge knuckle-walking forearms with three great hooked bone claws',
  anchors: [
    'shaggy rust-red fur with a high shoulder hump',
    'a broad blunt dark-umber muzzle',
    'dark knuckle pads with pale scars',
    'a thick tail it props itself on',
  ],
  eyes: 'stern, small and deep-set under a heavy brow; scar-pink irises',
  stages: [
    {
      formId: formId('vastcub'),
      name: 'Vastcub',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['fighting'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
    },
    {
      formId: formId('hammerpaw'),
      name: 'Hammerpaw',
      stage: 2,
      from: formId('vastcub'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change: 'A developing crest and the emerging markings of Vastmaul',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
    },
    {
      formId: formId('vastmaul'),
      name: 'Vastmaul',
      stage: 3,
      from: formId('hammerpaw'),
      cls: 'xl',
      scale: 1,
      types: ['fighting'],
      change: 'single legendary form: a hunched ground-sloth titan on huge clawed knuckles',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
      branchNote: 'One of the three elders (strength); met in the First Wilds.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Platefist (an upright pangolin brawler): Vastmaul is on all fours, shaggy rather than plated, and its claws fold back on the ground.',
    'Archetypes avoided: a big sleepy round bear-like eater; a white snow ape; a hulking red ape with boxing gloves. No gloves or wraps, no round belly patch; the fists are bare knuckle pads with claws.',
  ],
  nameNotes: 'Vast + maul (to strike heavily; also a heavy hammer).',
  alternates: ['Elderfist', 'Clawmaul'],
  lore: 'The scars on a Vastmaul knuckle are counted like rings in a tree; the oldest has more than anyone has lived to count.',
};
