import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mazemite'),
  version: 2,
  concept:
    'A velvet worm that shoots sticky slime nets from glands beside its head; the grown form drapes itself in lace-like threads and carries a maze pattern like the ruin floors it hunts in.',
  inspiration: [
    'velvet worms: a soft velvety ringed body on many stubby legs, two ringed antennae, slime glands that spray a sticky net',
    'the maze and meander floor carvings of the step-pyramid ruins',
    'lace and net-making: threads that harden as they dry',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['wet leaf litter on the forest floor', 'river caves', 'dark corridors inside the ruins'],
  plan: 'myriapod',
  motion: 'slow gliding slither idle; strike attack (a slime-net spray)',
  typeLogic:
    'Bug: a soft many-legged invertebrate with antennae, hunting smaller bugs in the litter. Its slime nets are a bug-like trapping weapon rather than a separate element.',
  palette: { base: '#9E3B5B', second: '#F1E9DA', accent: '#E0A24A', extra: '#4A1C30' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'many short soft legs with tiny claws, two ringed antennae, a ringed body and a sticky net of threads',
  },
  hook: 'the slime-net spray: two amber gland papillae beside the head, each squirting a wavy pale glue thread forward and down; the grown form fans three threads into a net',
  anchors: [
    'a long, soft, tapered velvet-maroon body with fine ring creases and amber tubercles',
    'many stubby cone legs (lobopods), the far ones dark plum',
    'ringed antennae and a round soft head',
    'pale slime threads',
  ],
  eyes: 'bead, small and glossy at the antenna bases; a calm, sleepy look',
  stages: [
    {
      formId: formId('mazemite'),
      name: 'Mazemite',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug'],
      change: 'base: a long, low velvet worm on stubby cone legs, squirting two wavy slime threads forward',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('mazerun'),
      name: 'Mazerun',
      stage: 2,
      from: formId('mazemite'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'A developing crest and the emerging markings of Mazeweaver',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('mazeweaver'),
      name: 'Mazeweaver',
      stage: 3,
      from: formId('mazerun'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change:
        'larger, rearing its front third to hunt and fanning three slime threads into a net; a gold maze pattern on the back and a pale lace shawl of dried slime draped over its shoulders, hanging in scallops',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Sandsift line serpents have no legs; this is a soft-bodied many-legged worm.',
    'Archetypes avoided: a segmented centipede with poison fangs and hard plates (no jointed legs, no forcipules, no plates: soft cone legs and a velvet skin); a caterpillar spinning silk from its mouth (the jets come from glands beside the head, not the mouth).',
  ],
  nameNotes: 'Maze (the ruin maze pattern, and "amaze") + pod (the soft legs, lobopods); maze + weaver.',
  alternates: ['Mazelure', 'Mazelace'],
  lore: 'Lost walkers in the ruin corridors follow the lace threads out; the threads only ever lead deeper.',
};
