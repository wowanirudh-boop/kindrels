/**
 * Stiltmoor's tide office (track TOWNLIFE-tidewater): where the gatekeepers log every tide. The
 * tide clerk keeps the charts; the spring-tide marks tell the town's story.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'stiltmoor-tide-office',
    name: 'Stiltmoor tide office',
    ground: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WSSSwwwnnnW',
      'WwwwwwwwwwW',
      'WwKKwwwwwwW',
      'WwwwwwwwxxW',
      'WWWWDWWWWWW',
    ],
    back: { areaId: 'stiltmoor', warpId: 'tide-office-door' },
    objects: [
      { kind: 'npc', id: 'tide-clerk', x: 2, y: 3, facing: 'down' },
      {
        kind: 'sign',
        id: 'chart',
        x: 5,
        y: 2,
        text: 'Spring tide marks, this year: two over the red line. The gates must hold.',
      },
    ],
  }),
);
