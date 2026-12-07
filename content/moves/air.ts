/** Air moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { critStage, MOVE_PROVENANCE, move, recoil, sideCondition, stages, weather } from './_helpers';

const T = 'air';

export const AIR_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'breeze-cut', 'Breeze Cut', 1, 'special', 40, 100, 'basic', 'A thin, sharp breeze.'),
  move(
    T,
    'buffeting-wind',
    'Buffeting Wind',
    1,
    'status',
    0,
    100,
    'basic',
    'Batters the foe with wind. Lowers its accuracy.',
    {
      effects: [stages('accuracy', -1)],
      role: 'debuff',
    },
  ),
  move(T, 'swoop', 'Swoop', 2, 'physical', 55, 100, 'basic', 'Swoops down on the foe.', {
    tags: ['contact'],
  }),
  move(T, 'whistling-wind', 'Whistling Wind', 2, 'special', 50, 100, 'basic', 'A shrill wind that cuts.', {
    tags: ['sound'],
  }),
  move(
    T,
    'gale-slice',
    'Gale Slice',
    3,
    'special',
    75,
    100,
    'advanced',
    'A blade of wind. Lands critical hits more often.',
    {
      effects: [critStage(1)],
    },
  ),
  move(
    T,
    'favouring-wind',
    'Favouring Wind',
    3,
    'status',
    0,
    null,
    'advanced',
    'Sets a wind at its side’s back for four turns, doubling their Speed.',
    {
      target: 'ownSide',
      effects: [sideCondition('followingWind')],
    },
  ),
  move(
    T,
    'talon-dive',
    'Talon Dive',
    4,
    'physical',
    85,
    100,
    'advanced',
    'Folds its wings and dives talons-first.',
    {
      tags: ['contact'],
      requires: ['wings'],
    },
  ),
  move(T, 'vortex-lance', 'Vortex Lance', 4, 'special', 90, 100, 'advanced', 'A spinning spear of air.'),
  move(T, 'gale-call', 'Gale Call', 5, 'status', 0, null, 'advanced', 'Raises a gale for five turns.', {
    target: 'field',
    tags: ['weather'],
    effects: [weather('gale')],
    role: 'element',
  }),
  move(
    T,
    'skyfall-strike',
    'Skyfall Strike',
    5,
    'physical',
    100,
    95,
    'powerful',
    'Falls on the foe from the top of the sky.',
    {
      tags: ['contact'],
    },
  ),
  move(
    T,
    'jetstream-burst',
    'Jetstream Burst',
    6,
    'special',
    120,
    85,
    'powerful',
    'Pulls down the high jetstream onto the foe.',
    {
      track: 'accuracy',
    },
  ),
  move(
    T,
    'zenith-plunge',
    'Zenith Plunge',
    6,
    'physical',
    120,
    100,
    'powerful',
    'Plunges from the zenith and takes part of the impact.',
    {
      tags: ['contact', 'recoil'],
      effects: [recoil(0.33)],
    },
  ),
]);
