/** Dragon moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { MOVE_PROVENANCE, move, selfStages, stages, volatile } from './_helpers';

const T = 'dragon';

export const DRAGON_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(
    T,
    'scale-swipe',
    'Scale Swipe',
    1,
    'physical',
    40,
    100,
    'basic',
    'Scrapes the foe with hard scales.',
    {
      tags: ['contact'],
    },
  ),
  move(
    T,
    'elder-gaze',
    'Elder Gaze',
    1,
    'status',
    0,
    100,
    'basic',
    'An old, unblinking gaze. Lowers the foe’s Attack.',
    {
      effects: [stages('atk', -1)],
      role: 'debuff',
    },
  ),
  move(T, 'scaleflare', 'Scaleflare', 2, 'special', 55, 100, 'basic', 'Its scales flare with old power.'),
  move(T, 'tail-sweep', 'Tail Sweep', 2, 'physical', 50, 100, 'basic', 'A wide, heavy sweep.', {
    tags: ['contact'],
  }),
  move(
    T,
    'regal-poise',
    'Regal Poise',
    3,
    'status',
    0,
    null,
    'advanced',
    'Draws itself up. Raises Special Attack and Speed.',
    {
      target: 'self',
      effects: [selfStages('spa', 1), selfStages('spe', 1)],
    },
  ),
  move(T, 'talon-rend', 'Talon Rend', 3, 'physical', 75, 100, 'advanced', 'Rends with great talons.', {
    tags: ['contact'],
    requires: ['claws'],
  }),
  move(
    T,
    'ancestral-blast',
    'Ancestral Blast',
    4,
    'special',
    90,
    100,
    'advanced',
    'Breathes out the power of its ancestors.',
  ),
  move(
    T,
    'horncrest-charge',
    'Horncrest Charge',
    4,
    'physical',
    85,
    100,
    'advanced',
    'Charges crest-first.',
    {
      tags: ['contact'],
    },
  ),
  move(
    T,
    'hoard-guard',
    'Hoard Guard',
    5,
    'status',
    0,
    null,
    'defensive',
    'Guards what is its own. Raises Defence and Special Defence.',
    {
      target: 'self',
      effects: [selfStages('def', 1), selfStages('spd', 1)],
      role: 'defence',
    },
  ),
  move(T, 'skyrend-dive', 'Skyrend Dive', 5, 'physical', 100, 95, 'powerful', 'Dives from a great height.', {
    tags: ['contact'],
  }),
  move(
    T,
    'cataclysm-breath',
    'Cataclysm Breath',
    6,
    'special',
    130,
    90,
    'powerful',
    'A breath that ends things. Sharply lowers its Special Attack.',
    {
      effects: [selfStages('spa', -2)],
    },
  ),
  move(
    T,
    'tyrant-crush',
    'Tyrant Crush',
    6,
    'physical',
    120,
    100,
    'powerful',
    'A furious crush that leaves it dazed.',
    {
      tags: ['contact'],
      effects: [volatile('confused', undefined, true)],
    },
  ),
]);
