/** Old Maren’s cottage (track TOWNLIFE-fjord): old Maren’s cottage: a stove, her late husband’s sea chest, and a rug her son wove. */
import { defineArea } from '../../../_lib';
import { fjordRoom } from './rooms';

export const AREA = defineArea(
  fjordRoom({
    id: 'harrowhaven-maren',
    town: 'harrowhaven',
    townWarp: 'maren-door',
    name: 'Old Maren’s cottage',
    ground: ['WWWWWWWWW', 'WWWWWWWWW', 'W!ffSSSfW', 'WfffffffW', 'WmmmffffW', 'WmmmffffW', 'WWWWDWWWW'],
    objects: [
      { kind: 'npc', id: 'maren-lodger', x: 5, y: 4, facing: 'left' },
      {
        kind: 'sign',
        id: 'notice',
        x: 7,
        y: 5,
        text: 'A sea chest. On the lid, carved: ‘Eirik’s father. Lost at sea, home in spirit.’',
      },
    ],
  }),
);
