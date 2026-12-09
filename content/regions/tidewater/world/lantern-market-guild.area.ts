/**
 * The guild barge's council room at Lantern Market (track TOWNLIFE-tidewater): the gate plans on
 * the wall, the guild clerk at the long desk and the gate engineer who has doubts.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'lantern-market-guild',
    name: 'Guild barge',
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WlSSSScccSSSSlW',
      'WwwwwwwwwwwwwwW',
      'WwwKKKKKKKKKwwW',
      'WwwwwwwwwwwwwwW',
      'WxwwwmmmmmwwwxW',
      'WxxwwwwwwwwwxxW',
      'WWWWWWWDWWWWWWW',
    ],
    back: { areaId: 'lantern-market', warpId: 'guild-door' },
    colors: { W: 0x8a6a48, m: 0x3a74c0 },
    objects: [
      { kind: 'npc', id: 'guild-clerk', x: 7, y: 3, facing: 'down' },
      { kind: 'npc', id: 'gate-engineer', x: 11, y: 5, facing: 'up' },
      {
        kind: 'sign',
        id: 'plans',
        x: 13,
        y: 3,
        text: 'Sluice gate plans, sheet four. Someone has written "WHERE DOES THE SILT GO?" in the margin.',
      },
    ],
  }),
);
