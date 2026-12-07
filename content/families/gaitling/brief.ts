import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gaitling'),
  version: 1,
  concept:
    'A kick-boxing stilt bird of the savanna steppe that stomps snakes with armoured, scale-gaitered legs under a crest of black quills.',
  inspiration: [
    'secretary bird: long stilt legs, a crest of black quill plumes, a hooked raptor beak and snake-stomping kicks',
    'a kick-boxer in a high guard: one leg chambered for a front kick, shins armoured like gaiters',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['savanna steppe', 'the grass flats below the sun-clock pillars'],
  plan: 'wader',
  motion: 'bob idle with a crest flick; strike attack (Gaitstomp lands a front kick)',
  typeLogic:
    'Fighting at every stage: it hunts by kicking, and its legs carry red-orange scale gaiters and big taloned feet.',
  palette: { base: '#C8CDD3', second: '#2C2B33', accent: '#E0582C', extra: '#F1E5C6' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting:
      'big taloned feet and red-orange scaled shins; a trapezoid, wide-legged stance and a chambered front kick',
  },
  hook: 'a crest of black quill plumes swept back from the head, three quills at stage 1, five at stage 2, seven at stage 3',
  anchors: [
    'pale ash-grey body and feathered "trousers", near-black flight feathers',
    'red-orange bare face skin around the eye',
    'hooked dark beak',
  ],
  eyes: 'keen (lidded, focused; stern at stage 3) with a dark iris inside a red-orange bare-skin patch; no brows beyond the lid',
  stages: [
    {
      formId: formId('gaitling'),
      name: 'Gaitling',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting'],
      change: 'base: a gawky downy chick on long knobby legs and big feet, a stub crest of three quills',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('gaitstride'),
      name: 'Gaitstride',
      stage: 2,
      from: formId('gaitling'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change:
        'a lean striker in a long stride, body level, neck forward; adds red-orange scale gaiters on the shins; five quills',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('gaitstomp'),
      name: 'Gaitstomp',
      stage: 3,
      from: formId('gaitstride'),
      cls: 'l',
      scale: 1,
      types: ['fighting'],
      change:
        'a tall champion standing on one leg with the other chambered in a front kick; adds two long tail plumes; seven quills',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other waders; the black quill crest and red scaled shins are the only hook, no crown or comb.',
    'Archetypes avoided: a kicking humanoid fighter with spring legs; a long-legged fighting rooster; a leek-carrying duck. No worn wraps or belts: the gaiters are scales.',
  ],
  nameNotes:
    'Slot sw-x3-05. Gait (stride, the leg) + -ling / stride / stomp. Every stage keeps "Gait"; the endings climb from a fledgling to a champion\'s stomp. Renamed from Gaitpeck (read as one syllable by the name checker).',
  alternates: ['Quillkick', 'Stompquill'],
  lore: 'Steppe herders count a Gaitstomp in their flock as worth three dogs: no snake crosses its grass twice.',
};
