import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('grizzpark'),
  version: 3,
  concept:
    'A desert ground squirrel that shades itself under its own bushy tail held up like a parasol; the grizzled tail hairs crackle with static in the dry heat, and the adult stands tall with the tail fanned right over its head as a sparking canopy.',
  inspiration: [
    'Cape ground squirrels, which flick their bushy tails over their backs as sunshades in the open desert',
    'static electricity making dry hair stand on end and crackle',
    'a parasol held up against the noon sun',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['savanna steppe burrows', 'the dune sea edges by the fallen star-gate'],
  plan: 'biped',
  motion: 'sway idle with the tail parasol tilting; strike attack with a static jolt from the tail tips',
  typeLogic:
    'Electric: the grizzled tail hairs are charged with static and end in sharp yellow spark tips. Normal: a plain, soft-bodied burrow mammal.',
  palette: { base: '#EFE2B4', second: '#34323B', accent: '#FFCF0A', extra: '#FFFBF0' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'sharp yellow spark tips and zigzag ticks along the edge of the tail parasol',
    normal: 'a plain, soft upright body with a white side stripe and belly',
  },
  hook: 'a huge bushy grizzled tail held up as a parasol, its hairs tipped with static sparks: arched up behind at stage 1, fanned over the head as a canopy at stage 2',
  anchors: [
    'pale sand-cream fur with a white side stripe and white eye rings',
    'small round ears and long charcoal digging claws',
    'a banded charcoal-and-white bushy tail',
  ],
  eyes: 'round, dark, with white eye rings',
  stages: [
    {
      formId: formId('grizzpark'),
      name: 'Grizzpark',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'normal'],
      change:
        'base: a squirrel sitting up on its haunches, paws at the chest, the bushy tail arched up behind like a furled parasol',
      anatomy: ['legs', 'hands', 'tail', 'claws'],
    },
    {
      formId: formId('grizzvolt'),
      name: 'Grizzvolt',
      stage: 2,
      from: formId('grizzpark'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'normal'],
      change:
        'stands tall on its hind legs with one paw raised; the tail sweeps up and over its head as a wide open canopy, spark ticks crackling along its rim',
      anatomy: ['legs', 'hands', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the meerkat sentry (Heedkit) stands upright too; this line is a squirrel read by the parasol tail, not a sentinel with a crest.',
    'Danger list: a small yellow electric rodent with red cheek circles and a zigzag tail. This line has a pale cream body, no cheek circles, and a broad round bushy banded tail; yellow is only on small spark tips at the tail rim.',
  ],
  nameNotes:
    'Slot sw-x2-01. Grizz (grizzled tail fur) + spark; grizz + volt. Both stages keep "Grizz". Renamed from Guardkit when the concept changed from a meerkat sentry to a ground squirrel.',
  alternates: ['Gristail', 'Grisol'],
  lore: 'Herders say a Grizzvolt’s parasol hums before a dust storm, and that standing under it once will make your hair stand up all day.',
};
