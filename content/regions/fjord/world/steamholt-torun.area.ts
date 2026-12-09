/** Old Torun’s house (track TOWNLIFE-fjord): old Torun’s house: a stove, shelves of home-made salves, a rug by the door. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'steamholt-torun',
    town: 'steamholt',
    townWarp: 'torun-door',
    name: 'Old Torun’s house',
    ground: ['WWWWWWWWW', 'WWWWWWWWW', 'W!ffSSSfW', 'WfffffffW', 'WmmmffffW', 'WWWWDWWWW'],
    objects: [
      { kind: 'npc', id: 'torun-niece', x: 3, y: 3, facing: 'down' },
      {
        kind: 'sign',
        id: 'notice',
        x: 6,
        y: 4,
        text: 'A shelf of jars: salve, salve, salve, and one marked ‘not salve’.',
      },
    ],
  }),
);
