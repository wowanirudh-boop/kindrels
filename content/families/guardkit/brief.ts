import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('guardkit'),
  version: 2,
  concept:
    'A sentinel meerkat that stands upright on lookout while its fur stands on end with static, crackling into a tall crest as it grows.',
  inspiration: [
    'meerkat sentries standing upright on their hind legs, tail propped behind, dark eye rings',
    'static electricity raising hair on end before a dry-country thunderstorm',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['savanna steppe burrows', 'the dune sea edges by the fallen star-gate'],
  plan: 'biped',
  motion: 'sway idle with quick head turns; strike attack with a static jolt',
  typeLogic:
    'Electric: the raised fur crest is charged with static and drawn as sharp spikes. Normal: a plain, soft-bodied burrow mammal.',
  palette: { base: '#EFE2B4', second: '#34323B', accent: '#FFCF0A', extra: '#FFFBF0' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'sharp zigzag spikes of static-raised fur in electric yellow; a lightning-bolt dark mask',
    normal: 'a plain, soft upright body with a white belly',
  },
  hook: 'a crest of static-raised fur: three spikes on the crown at stage 1, a tall crackling crest from crown to shoulders at stage 2',
  anchors: [
    'pale lemon-cream fur with a white belly',
    'charcoal eye mask, ears, paws and tail tip',
    'upright sentinel stance on hind legs with the tail propped behind',
  ],
  eyes: 'keen (watchful lid) with electric-yellow irises inside the dark mask',
  stages: [
    {
      formId: formId('guardkit'),
      name: 'Guardkit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'normal'],
      change: 'base: an upright pup with a big head, paws held at the chest, a three-spike static crest',
      anatomy: ['legs', 'hands', 'tail', 'claws'],
    },
    {
      formId: formId('guardvolt'),
      name: 'Guardvolt',
      stage: 2,
      from: formId('guardkit'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'normal'],
      change:
        'a tall lean sentinel up on tiptoe, tail planted as a tripod, one forepaw raised to shade its eyes; dark back bands and belly-fur seams; the crest grows from crown to shoulders with static spark ticks; the dark eye rings become a lightning-bolt mask',
      anatomy: ['legs', 'hands', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other upright small mammals; the static crest is the only hook.',
    'Archetypes avoided: a small yellow electric rodent with red cheek circles and a zigzag tail. This line has no cheek circles at all, a straight thin tail with a dark tip, a pale cream body and an upright meerkat build.',
  ],
  nameNotes:
    'Slot sw-x2-01. Guard (the sentinel) + kit (a young animal) / volt. Both stages keep "Guard". The -kit diminutive is the one diminutive in this set of five.',
  alternates: ['Sentrikit', 'Staticat'],
  lore: 'A Guardvolt on lookout feels a storm a day before it comes; its crest rises and the whole burrow goes below.',
};
