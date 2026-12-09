/** The Wayhearth bathhouse (track TOWNLIFE-first-wilds): the hot spring's indoor pool, benches round it, steam off the water. */
import { defineArea } from '../../../_lib';
import { homeRoom } from './interiors';

export const AREA = defineArea(
  homeRoom('wayhearth-bathhouse', 'wayhearth', 'bath-door', 'Wayhearth bathhouse', {
    floor: 'f',
    rows: [
      'WWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWW',
      'WBffSSfffffSSffBW',
      'WfffffffffffffffW',
      'WfffOOOOOOOOOfffW',
      'Wff6OOOOOOOOOfffW',
      'WfffOOOOOOOOO7ffW',
      'WfffffffffffffffW',
      'WSS8fffffffffffSW',
      'WWWWWWWWDWWWWWWWW',
    ],
    people: [
      { id: 'wayhearth-bath-attendant', facing: 'right' },
      { id: 'wayhearth-soaker', facing: 'left' },
    ],
    sign: 'Bathe the Kindrel, not the boots. Steam is free.',
  }),
);
