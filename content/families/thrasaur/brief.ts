import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('thrasaur'),
  version: 1,
  concept:
    'A crimson raptor-dragon that roams coasts, fjords, starlit uplands and the city rail yards: a fast hunter on jointed hind legs with sickle claws, a horned frill it flares to threaten, and a finned tail to steer.',
  inspiration: [
    'dromaeosaur raptors: jointed digitigrade legs with a raised sickle claw, small clawed arms',
    'frilled lizards and horned chameleons: a fan crest that flares open',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 4,
    regions: ['tidewater', 'starwell', 'fjord', 'iron-capital'],
  },
  habitats: ['Tidewater dunes', 'Starwell uplands', 'Fjord shingle beaches', 'Iron Capital rail yards'],
  plan: 'theropod',
  motion: 'breathe idle with a frill twitch; lunge attack, sickle claw first',
  typeLogic:
    'Dragon: deep crimson scales, gold horns and a fan crest of triangular spines; the horned frill and the triangular back ridge carry the Dragon cue.',
  palette: { base: '#A8324A', second: '#F0D9C0', accent: '#E8B23A', extra: '#4A1E2A' },
  typeCueSlot: 'accent',
  shapeCues: {
    dragon: 'gold back-swept horns, a fan frill of pointed spines and a ridge of triangular back plates',
  },
  hook: 'a horned frill crest: a crimson-rimmed spined fan with a dark core behind the head, and two gold back-swept horns',
  anchors: [
    'deep crimson scales with a cream throat and belly',
    'jointed hind legs with a raised gold sickle claw',
    'a finned tail with a gold rudder fin',
  ],
  eyes: 'keen, gold irises, set high on a long snout',
  stages: [
    {
      formId: formId('thrashlet'),
      name: 'Thrashlet',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['dragon'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns', 'fins'],
    },
    {
      formId: formId('thundertooth'),
      name: 'Stormtusk',
      stage: 2,
      from: formId('thrashlet'),
      cls: 'm',
      scale: 1,
      types: ['dragon'],
      change: 'A developing crest and the emerging markings of Thrasaur',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns', 'fins'],
    },
    {
      formId: formId('thrasaur'),
      name: 'Thrasaur',
      stage: 3,
      from: formId('thundertooth'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'single form: a level-backed raptor-dragon with a horned frill crest, sickle claws and a finned tail',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns', 'fins'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other theropods; keep the dark fan frill with two gold horns as the head silhouette, never a plain crest.',
    'Archetypes avoided: a winged orange fire lizard; a blue land-shark dragon; a tyrant lizard with a big head and tiny arms.',
  ],
  nameNotes: 'Thrash + -saur (lizard).',
  alternates: ['Thrillsaur', 'Thornsaur'],
  lore: 'Rail crews know a Thrasaur by the flash of its frill before they hear it.',
};
