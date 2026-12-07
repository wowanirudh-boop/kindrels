/** Light moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { heal, MOVE_PROVENANCE, move, sideCondition, stages, terrain } from './_helpers';

const T = 'light';

export const LIGHT_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'glimmer', 'Glimmer', 1, 'special', 40, 100, 'basic', 'A small flash of light.'),
  move(
    T,
    'gentle-glow',
    'Gentle Glow',
    1,
    'status',
    0,
    100,
    'basic',
    'A soft glow that calms the foe. Lowers its Attack.',
    {
      effects: [stages('atk', -1)],
      role: 'debuff',
    },
  ),
  move(
    T,
    'halo-strike',
    'Halo Strike',
    2,
    'physical',
    55,
    100,
    'basic',
    'Strikes wrapped in a ring of light.',
    {
      tags: ['contact'],
    },
  ),
  move(T, 'prism-dart', 'Prism Dart', 2, 'special', 50, 100, 'basic', 'Splits light into a sharp dart.'),
  move(
    T,
    'radiant-mend',
    'Radiant Mend',
    3,
    'status',
    0,
    null,
    'defensive',
    'Bathes itself or an ally in warm light, restoring half of maximum HP.',
    {
      target: 'selfOrAlly',
      tags: ['heal'],
      effects: [heal(0.5)],
      role: 'heal',
    },
  ),
  move(T, 'gleam-lance', 'Gleam Lance', 3, 'physical', 75, 100, 'advanced', 'A thrust of hardened light.', {
    tags: ['contact'],
  }),
  move(T, 'dawn-ray', 'Dawn Ray', 4, 'special', 90, 100, 'advanced', 'The first ray of morning, focused.', {
    tags: ['beam'],
  }),
  move(
    T,
    'silver-mist',
    'Silver Mist',
    4,
    'status',
    0,
    null,
    'advanced',
    'Spreads a shining mist over the ground for five turns.',
    {
      target: 'field',
      tags: ['terrain'],
      effects: [terrain('mist')],
      role: 'element',
    },
  ),
  move(
    T,
    'lumen-ward',
    'Lumen Ward',
    5,
    'status',
    0,
    null,
    'defensive',
    'Raises a ward of light that softens special hits on its side.',
    {
      target: 'ownSide',
      effects: [sideCondition('ward')],
      role: 'defence',
    },
  ),
  move(T, 'radiant-rush', 'Radiant Rush', 5, 'physical', 100, 100, 'powerful', 'Rushes in, shining.', {
    tags: ['contact'],
  }),
  move(
    T,
    'zenith-radiance',
    'Zenith Radiance',
    6,
    'special',
    120,
    90,
    'powerful',
    'Light from directly overhead, blinding and hot.',
    {
      track: 'accuracy',
    },
  ),
  move(
    T,
    'daystar-smite',
    'Daystar Smite',
    6,
    'physical',
    120,
    90,
    'powerful',
    'Smites with the weight of the morning star.',
    {
      tags: ['contact'],
      track: 'accuracy',
    },
  ),
]);
