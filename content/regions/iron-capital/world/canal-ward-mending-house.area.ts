/**
 * Canal Ward's mending house (track TOWNLIFE-iron-capital): a long, low room on the north
 * island with the healer's desk against the back wall, water jars along the east end and a mat
 * by the west wall where the lock crews sit. The door is off to one side, the way the old
 * houses on the cut were built, and a flood line is painted on the wall.
 */
import { defineArea } from '../../../_lib';
import { mendingHouse } from './interiors';

export const AREA = defineArea(
  mendingHouse({
    town: 'canal-ward',
    name: 'Canal Ward',
    rows: [
      'HHHHHHHHHHHHHHH',
      'HHHHHHHHHHHHHHH',
      'HPffffKKfKKfffH',
      'HfffffffffffffH',
      'HmmffffffffffQH',
      'HmmffffffffffQH',
      'HfffffffffffffH',
      'HHHDHHHHHHHHHHH',
    ],
    healer: { x: 8, y: 2 },
    folk: [
      { x: 2, y: 4, facing: 'right' },
      { x: 12, y: 3, facing: 'left' },
    ],
    coach: { x: 6, y: 5, facing: 'up' },
    signs: [
      { id: 'notice', x: 1, y: 6, text: 'Rest is free. If your team falls in battle, you wake up here.' },
      {
        id: 'flood-line',
        x: 12,
        y: 6,
        text: 'A line painted at knee height: “The wet year. The water came this high.”',
      },
    ],
    legend: { f: { tile: 'wet-tile', color: 0xb8c8cc } },
  }),
);
