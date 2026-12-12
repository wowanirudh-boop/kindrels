import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nightgape'),
  version: 1,
  concept:
    'A nocturnal perching bird puffed into a round ball of mottled dove-mauve plumage, with huge yellow eyes, an enormous wide gape and stub feet clamped on a broken branch stub.',
  inspiration: [
    'potoos and frogmouths: cryptic night birds that sit like a broken branch, with huge eyes and a gape wider than the head',
    'an owl puffing its plumage into a ball on a cold night',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['rainforest canopy', 'overgrown ruins', 'step-pyramid'],
  plan: 'round',
  motion:
    'bob idle (a slow sleepy sway on its perch); pounce attack (a sudden lunge with the gape wide open)',
  typeLogic:
    'Normal: a plain, soft, everyday night bird whose only weapons are its startling eyes and its gape.',
  palette: { base: '#B9A9C6', second: '#EFE6DA', accent: '#F4C430', extra: '#5E4636' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain rounded ball of soft plumage with soft feather wedges, in warm neutrals' },
  hook: 'the huge yellow eyes above an enormous wide gape that runs back under them',
  anchors: [
    'round puffed dove-mauve plumage with cream mottling',
    'pale cream face disk and tiny bristle brow tufts',
    'stub feet with dark claws gripping a short broken branch stub',
  ],
  eyes: 'wide, huge, yellow irises; set close in a pale face disk above the gape',
  stages: [
    {
      formId: formId('nightnip'),
      name: 'Nightnip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'beak', 'wings', 'claws'],
    },
    {
      formId: formId('gulpern'),
      name: 'Gulpern',
      stage: 2,
      from: formId('nightnip'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Nightgape',
      anatomy: ['legs', 'beak', 'wings', 'claws'],
    },
    {
      formId: formId('nightgape'),
      name: 'Nightgape',
      stage: 3,
      from: formId('gulpern'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change:
        'single form: an upright round night bird with layered folded wings, a long hanging tail, a short hooked bill with bristle tufts and a wide gape lined in yellow that sweeps back under the eyes, perched upright on a broken branch stump with its long tail hanging down beside it',
      anatomy: ['legs', 'beak', 'wings', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other round birds (a round seabird chick with a striped beak); here the bill is short, wide and dark, and the eyes are the dominant feature.',
    'Archetypes avoided: a brown owl with a clock-face head; a round pink balloon singer; a round purple gas ghost with a grin (the gape is a closed hooked bill, never a toothy grin, and the bird stands on real feet).',
    'Feathers, wings, tail, feet and the branch keep it a bird with anatomy, not a ball with a face.',
  ],
  nameNotes:
    'Night + gape (the wide mouth of a nightjar-type bird). Catalog slot ca-x1-01; form slots ca-x1-01 (Nightgape).',
  alternates: ['Nightmaw', 'Nookgape'],
  lore: 'Ruin guards mistake a sleeping Nightgape for a broken branch until it opens its eyes.',
};
