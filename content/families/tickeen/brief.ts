import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tickeen'),
  version: 1,
  concept:
    'An upright meerkat sentinel that feels danger a few ticks before it comes; it props itself on its ringed tail and never blinks on watch.',
  inspiration: [
    'meerkats standing sentry on their hind legs with a tail prop',
    'the ticking of a clock counting down, and the old idea of a sixth sense',
    'ring-tailed lemur tail banding',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 2, regions: ['canopy', 'iron-capital'] },
  habitats: ['chimney tops and clock towers', 'canopy lookout branches'],
  plan: 'biped',
  motion: 'sway idle, head turning on watch; strike attack (a quick paw jab)',
  typeLogic:
    'Psychic: it senses danger before it happens, shown by violet rings on the tail and violet-tinged eye patches; it stands symmetric and still. Normal: an everyday small mammal with plain round forms.',
  palette: { base: '#E9C9A0', second: '#FFFCF7', accent: '#9A6AD0', extra: '#5A4A3E' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'violet rings round the tail and round eye patches; an upright, symmetric sentinel stance',
    normal: 'plain rounded pear body, round ears and a soft wedge snout',
  },
  hook: 'a long violet-ringed tail planted on the ground as a third leg',
  anchors: [
    'dark round eye patches with violet irises',
    'pale sand fur with a cream front',
    'forepaws held up at the chest with dark claws',
  ],
  eyes: 'oval, two, framed by dark round eye patches; violet irises; a small dark nose on a pointed snout',
  stages: [
    {
      formId: formId('tickeen'),
      name: 'Tickeen',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic', 'normal'],
      change: 'base: a small upright pup sitting back on its haunches, propped on its ringed tail',
      anatomy: ['legs', 'hands', 'claws', 'jaws', 'tail'],
    },
    {
      formId: formId('ticksentry'),
      name: 'Ticksentry',
      stage: 2,
      from: formId('tickeen'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'normal'],
      change:
        'stands tall on tiptoe with a long neck and one paw raised; the tail grows longer and its tip curls into a full ring',
      anatomy: ['legs', 'hands', 'claws', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other upright small mammals; the violet-ringed tail prop and dark eye patches are its read.',
    'Archetypes avoided: a striped scout rodent with a huge tail; a fox-like psychic with a forked tail; a lemur with a ringed tail held high.',
    'No headgear or hand-held items: the sentry read is posture only.',
  ],
  nameNotes: 'Tick (a clock tick; a moment ahead) + keen; tick + sentry. Shared "Tick-" root.',
  alternates: ['Tickwatch', 'Tocksentry'],
  lore: 'A Ticksentry on a clock tower turns to face a storm a full minute before the first gust.',
};
