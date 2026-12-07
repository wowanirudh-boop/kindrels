import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('promontyr'),
  version: 1,
  concept:
    'The story-anchor legendary of the Sky Shelf: a great dragon whose back is a headland of Astra stone broken off the shelf, its spine plates rising into a crag from which a thread of water falls upwards.',
  inspiration: [
    'sea-cliff headlands and stacks, with layered strata',
    'monitor lizards and wyverns (heavy limbs, folded wings)',
    'the up-falling gravity waterfall of the Sky Shelf',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the shattered island', 'the hollow core of the Astra stone'],
  plan: 'drake',
  motion: 'slow heavy breathing with the crag water rising; swoop attack with the folded wings snapping open',
  typeLogic:
    'Rock: its back is a living headland of Astra stone, angular sandstone plates and strata. Dragon: a horned, plated wyvern of deep slate indigo, the oldest power of the shelf.',
  palette: { base: '#5A5F8C', second: '#CDBFA4', accent: '#5CD0E4', extra: '#363A62' },
  typeCueSlot: 'second',
  shapeCues: {
    rock: 'angular sandstone polygons stacked along the spine into a stepped crag with strata seams',
    dragon: 'heavy back-swept horns and triangular plates on the neck and tail; deep saturated slate indigo',
  },
  hook: 'a stepped sandstone crag rising out of the spine plates, with a thread of water falling upwards from its peak',
  anchors: [
    'slate-indigo hide with a pale sandstone belly',
    'triangular sandstone plates along neck, back and tail',
    'heavy horned head with glowing cyan eyes',
    'folded dark wings with stone-pale finger bones',
  ],
  eyes: 'keen, cyan irises under a heavy sandstone brow plate; set in the front third of a long wedge head',
  stages: [
    {
      formId: formId('promontyr'),
      name: 'Promontyr',
      stage: 1,
      cls: 'colossal',
      scale: 1,
      types: ['rock', 'dragon'],
      change:
        'single form: a four-legged wyvern whose spine plates rise into a broken headland crag with an up-falling water thread; wings folded along the flank',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Pomagrove (a heavy beast with something rising from the back) - Promontyr stays a lean horned wyvern with angular rock, never moss or boughs.',
    'Not a turtle carrying an island: the crag is the spine itself, plates grow from neck to tail, there is no shell rim.',
    'Archetypes avoided: a grey rock serpent of joined boulders; a blue-and-silver time dragon with a chest gem; a red winged ground dragon.',
  ],
  nameNotes: 'Promontory + -tyr (lord). Pronounced PROM-on-teer.',
  alternates: ['Pinnacrest', 'Pierheadra', 'Pelagrag'],
  lore: 'Islanders say the Sky Shelf broke from Promontyr\'s back; when it sleeps on the sea, its crag is taken for one more island, and the water above it falls upward into the clouds.',
};
