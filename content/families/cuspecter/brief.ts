import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cuspecter'),
  version: 2,
  concept:
    'A ghost mantis that haunts the sunken customs house: a fog-silver mantis with a triangular head, big black eyes and a long neck-like prothorax, holding serrated steel-blade forelegs in the praying pose, while its pale abdomen fades behind it into drifting wisps.',
  inspiration: [
    'praying mantis: a triangular head with large eyes on a long prothorax, raptorial forelegs folded in the praying pose, a long abdomen under folded dead-leaf forewings',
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
    'Metal: the straight-edged, bevelled steel blades of the forelegs with serrated edges. Ghost: the pale abdomen fades out behind it into tapering wisps, and its colouring is the pale silver-lavender of fog.',
  palette: { base: '#CBC3E0', second: '#6F6690', accent: '#93A8BE', extra: '#F3F0FA' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'straight-edged steel blade forelegs with a bevel seam and serrated teeth',
    ghost: 'a pale abdomen whose tip frays into tapering fog wisps',
  },
  hook: 'serrated steel-blade raptorial forelegs folded in the praying pose under a triangular head',
  anchors: [
    'triangular head with large dark compound eyes on a long upright prothorax',
    'pale abdomen held out behind under dark folded wings, its tip fading into wisps',
    'four thin walking legs with raised knees',
  ],
  eyes: 'compound, two, on the corners of the triangular head; steel irises',
  stages: [
    {
      formId: formId('cuspirit'),
      name: 'Cuspirit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['metal', 'ghost'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('crescentveil'),
      name: 'Moongauze',
      stage: 2,
      from: formId('cuspirit'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'ghost'],
      change: 'A developing crest and the emerging markings of Cuspecter',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('cuspecter'),
      name: 'Cuspecter',
      stage: 3,
      from: formId('crescentveil'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'ghost'],
      change:
        'single form: an upright ghost mantis with steel blade forelegs in the praying pose and an abdomen fading into wisps',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Twigjab (a green mantis with hammer-club forelegs and red eyes); Cuspecter stays fog-silver and steel with dark eyes, serrated blades and a wisp-tipped abdomen, never green and never clubs.',
    'Archetypes avoided: a green scythe-armed mantis with wings spread; a pink orchid mantis; a samurai-armoured insect with sword arms.',
    'The blades stay forelegs (femur and tibia with a fold), never swords held in hands.',
  ],
  nameNotes: 'Cusp (a point, the crest and blade tips) + specter (a ghost).',
  alternates: ['Bladewisp', 'Customantis'],
  lore: 'Divers who search the sunken customs house say the paperwork there is still being cut, one serrated stroke at a time.',
};
