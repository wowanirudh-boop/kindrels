/**
 * The lamplighter's workshop in Grassreach (track TOWNLIFE-starwell): wicks, oil and glass on the
 * benches, lanterns hung to dry, and the almanac that says when the clock's shadow lights them.
 */
import { defineArea } from '../../../_lib';
import { landmarkRoom } from './interiors';

export const AREA = defineArea(
  landmarkRoom('grassreach', {
    id: 'grassreach-lamp-workshop',
    name: 'Lamplighter’s workshop',
    door: 'workshop-door',
    ground: [
      '###########',
      '#B.B.B.B.B#',
      '#.........#',
      '#SSS...SSS#',
      '#.........#',
      '#P.......P#',
      '#####E#####',
    ],
    npcs: [{ id: 'wick-trimmer', x: 5, y: 3, facing: 'down' }],
    signs: [
      {
        id: 'almanac',
        x: 8,
        y: 4,
        text: 'The lamp almanac. In pencil, this month: “Clock three minutes slow. Light lamps by hand.”',
      },
    ],
  }),
);
