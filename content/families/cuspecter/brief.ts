import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cuspecter'),
  version: 1,
  concept:
    'A ghost mantis that haunts the sunken customs house: its raptorial forelegs are serrated steel blades, its leafy ragged abdomen curls up over its back and frays into wisps, and a tall pointed crest rises from its head.',
  inspiration: [
    'ghost mantis: a dead-leaf mantis with a tall head crest, leafy leg lobes and a ragged abdomen curled over its back',
    'old steel blades and serrated customs-house paper cutters, and drifting fog',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 4,
    regions: ['tidewater', 'terrace', 'starwell', 'sky-shelf'],
  },
  habitats: ['the sunken customs house', 'foggy reed mazes at dusk', 'abandoned stilt-town lofts'],
  plan: 'mantid',
  motion:
    'sway idle, rocking like a leaf in a draught with its wisps trailing; strike attack with both blades',
  typeLogic:
    'Metal: the straight-edged, bevelled steel blades of the forelegs with serrated edges. Ghost: the abdomen and leg lobes fray into tapering wisps, and its colouring is the pale silver-lavender of fog.',
  palette: { base: '#CBC3E0', second: '#6F6690', accent: '#93A8BE', extra: '#F3F0FA' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'straight-edged steel blade forelegs with a bevel seam and serrated teeth',
    ghost: 'a ragged leafy abdomen that frays into tapering wisps; leaf lobes on the legs end in wisps',
  },
  hook: 'serrated steel-blade raptorial forelegs held folded and ready',
  anchors: [
    'tall pointed leaf crest on the head',
    'leafy ragged abdomen curled up over the back, fraying into wisps',
    'large compound eyes on a triangular head',
  ],
  eyes: 'compound, two, on the corners of the triangular head; steel irises',
  stages: [
    {
      formId: formId('cuspecter'),
      name: 'Cuspecter',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['metal', 'ghost'],
      change: 'single form: an upright ghost mantis with steel blade forelegs and a wispy curled abdomen',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other mantids and insects; keep the steel blades as the only hook, the crest and the wisps as anchors.',
    'Archetypes avoided: a green scythe-armed mantis with wings spread; a pink orchid mantis; a samurai-armoured insect with sword arms.',
    'The blades stay forelegs (femur and tibia with a fold), never swords held in hands.',
  ],
  nameNotes: 'Cusp (a point, the crest and blade tips) + specter (a ghost).',
  alternates: ['Bladewisp', 'Customantis'],
  lore: 'Divers who search the sunken customs house say the paperwork there is still being cut, one serrated stroke at a time.',
};
