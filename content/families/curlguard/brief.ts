import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('curlguard'),
  version: 4,
  concept:
    'A pangolin dockworker whose scales are forged plates; it starts as a guarded ball and grows into a brawler.',
  inspiration: [
    'pangolin rolling into an armoured ball',
    'forged foundry plate and a heavy digging claw (no worn gear: every plate grows from the body)',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['foundry yards', 'freight docks'],
  plan: 'biped',
  motion: 'Curlguard bobs and slams by rolling; Platefist sways and strikes with a fist',
  typeLogic: 'Fighting for the fists and guard stance; Metal for the forged-plate scales.',
  palette: { base: '#A8473C', second: '#F0DDBE', accent: '#A9BCCB', extra: '#E8B040' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting: 'big plated paws raised in a guard pose',
    metal: 'glossy overlapping scale plates with scalloped seams; steel claws',
  },
  hook: 'a plated ball with its paws raised in guard at stage 1; two big plated paws with steel claws held in a boxing guard at stage 2',
  anchors: [
    'brick-red glossy scale plates with scalloped seams',
    'cream face with a blunt tapering snout and amber nose',
    'three steel-blue claws on each paw',
  ],
  eyes: 'keen (lidded) with amber irises for a determined look; no brows',
  stages: [
    {
      formId: formId('curlguard'),
      name: 'Curlguard',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'metal'],
      change: 'base: a plated ball with a big head, the tail curled up the back, two small fists in guard',
      anatomy: ['hands', 'legs', 'tail', 'claws'],
    },
    {
      formId: formId('curlplate'),
      name: 'Curlplate',
      stage: 2,
      from: formId('curlguard'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'metal'],
      change: 'A developing crest and the emerging markings of Platefist',
      anatomy: ['hands', 'legs', 'tail', 'claws'],
    },
    {
      formId: formId('platefist'),
      name: 'Platefist',
      stage: 3,
      from: formId('curlplate'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'metal'],
      change:
        'stands upright on two legs with a plated barrel chest; both fists grow big, with red knuckle plates, held in a boxing guard (rear fist high by the snout, lead fist forward)',
      anatomy: ['hands', 'legs', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'No pointed upright ears or canid muzzle: the snout is a long tapering wedge with no ears at all.',
    'Archetypes avoided: a ball-rolling armadillo with a spiked shell; a steel-jawed humanoid fighter; boxing-glove marsupials (no gloves, no belt).',
    'Fists are its own plated paws, not equipment.',
  ],
  nameNotes: 'Curl + guard; plate + fist. Both stages carry the armour idea.',
  alternates: ['Rollguard', 'Plateknuckle'],
  lore: 'Dock crews leave a crate out for a Curlguard; by morning it has been carried to the right ship.',
};
