// Catalog slot: fj-x3-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('krilljab'),
  version: 1,
  concept:
    'A kelp-forest mantis shrimp that boxes: it folds its raptorial limbs into knuckle clubs and grows from a tiny jabber into an armoured bruiser.',
  inspiration: [
    'peacock mantis shrimp: stalked compound eyes, antennal scales, folded smashing clubs, a fan tail with coloured uropods',
    'boxers: a raised guard and a jab, growth from bantam to heavyweight',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp forests', 'sea caves', 'the whale-bone arch'],
  plan: 'crustacean',
  motion: 'bob idle (bouncing on its legs like a boxer); strike attack',
  typeLogic:
    'Water: a marine crustacean with a fan tail. Fighting: it punches with knuckle clubs held in a boxer guard.',
  palette: { base: '#2E9E8C', second: '#F4D6AE', accent: '#F2643C', extra: '#7656CF' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'teal shell, a fan tail of finned uropods, paddle-shaped antennal scales',
    fighting: 'big round coral knuckle clubs held up in a guard',
  },
  hook: 'two folded coral knuckle clubs held up in a boxer guard',
  anchors: [
    'teal segmented shell with a peach underside',
    'violet compound eyes on stalks',
    'coral fan tail with violet eyespots',
  ],
  eyes: 'compound, violet, on stalks; a small rostrum between them',
  stages: [
    {
      formId: formId('krilljab'),
      name: 'Krilljab',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water', 'fighting'],
      change: 'base: a tiny segmented shrimp, front raised, small knuckle clubs',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('krillbrawl'),
      name: 'Krillbrawl',
      stage: 2,
      from: formId('krilljab'),
      cls: 'm',
      scale: 1,
      types: ['water', 'fighting'],
      change:
        'its knuckle clubs grow heavy enough to crack mussel shells, and cream stripes mark its shell; it stands higher',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('krillmaul'),
      name: 'Krillmaul',
      stage: 3,
      from: formId('krillbrawl'),
      cls: 'l',
      scale: 1,
      types: ['water', 'fighting'],
      change: 'heavy shingled armour plates on its back; huge clubs with growth ridges',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Not a crab with pincers and not a lobster: no pincer claws at all, only folded club limbs; a long segmented body with a fan tail.',
    'Archetypes avoided: a pistol-claw shrimp with one oversized claw; a crab boxer with a clawed fist.',
  ],
  nameNotes: 'Krill (a small crustacean) + jab / brawl / maul.',
  alternates: ['Clubshrimp', 'Knucklekrill'],
  lore: 'Divers in the kelp forests hear a Krillmaul before they see it: each punch cracks like a shot underwater.',
};
