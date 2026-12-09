/**
 * The Ministry survey office in Delta Crown (track TOWNLIFE-tidewater): Surveyor Hollin's rented
 * rooms. The berth plan on the wall leaves one line blank.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'delta-crown-survey-office',
    name: 'Survey office',
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WSSSwwwwwSSSW',
      'WwwwwwwwwwwwW',
      'WwKKKwwwKKKwW',
      'WwwwwwwwwwwwW',
      'WpwwwwwwwwwpW',
      'WWWWWWDWWWWWW',
    ],
    back: { areaId: 'delta-crown', warpId: 'survey-office-door' },
    colors: { W: 0xd8d0e0 },
    objects: [
      { kind: 'npc', id: 'survey-clerk', x: 3, y: 3, facing: 'down' },
      {
        kind: 'sign',
        id: 'berth-plan',
        x: 10,
        y: 3,
        text: 'Plan: a deep-water berth at Delta Crown. Depth wanted: forty feet. Purpose: left blank.',
      },
    ],
  }),
);
