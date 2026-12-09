/**
 * Delta Crown's mending house: the city's tall hall of rest, columns and a wide counter for
 * arena days, with a bracket medic on duty.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { careHouse } from './interiors';

export const AREA = defineArea(
  careHouse({
    town: 'delta-crown',
    name: 'Delta Crown',
    ground: [
      'WWWWWWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWWWWWW',
      'WPfffpfffQQQfffpfffPW',
      'WfffffffffffffffffffW',
      'WffKKKKKKKfKKKKKKKffW',
      'WfffffffffffffffffffW',
      'WffpffffmmmmmffffpffW',
      'WffffffffmmmffffffffW',
      'WfffffffffffffffffffW',
      'WWWWWWWWWWDWWWWWWWWWW',
    ],
    healer: { x: 10, y: 4 },
    folk: [
      { x: 2, y: 5, facing: 'right' },
      { x: 17, y: 7, facing: 'left' },
    ],
    coach: { x: 14, y: 7, facing: 'up' },
    notice: { x: 1, y: 3, text: 'Rest between rounds. Lose in the arena and you wake up here.' },
    colors: { W: 0xd8d0e0, f: 0xe8e4ee, m: 0x8a3a5a },
    extra: [{ kind: 'npc', id: 'bracket-medic', x: 5, y: 3, facing: 'down' }],
  }),
);
