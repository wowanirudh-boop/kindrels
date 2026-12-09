/**
 * The mill house at Upriver Mill (track TOWNLIFE-tidewater): millstones in the corners and rice
 * sacks from the floodplain. Miller Vane, the hall twins' father, works the stones.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'upriver-mill-millhouse',
    name: 'The mill house',
    ground: [
      'WWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWW',
      'WggwwwwwwwwggW',
      'WggwwwwwwwwggW',
      'WwwwwxxxxwwwwW',
      'WwwwwwwwwwwwwW',
      'WxxwwwwwwwwwwW',
      'WWWWWWDWWWWWWW',
    ],
    back: { areaId: 'upriver-mill', warpId: 'millhouse-door' },
    colors: { W: 0xd8c8a8 },
    objects: [
      { kind: 'npc', id: 'miller-vane', x: 6, y: 5, facing: 'up' },
      { kind: 'npc', id: 'sack-hauler', x: 11, y: 4, facing: 'left' },
      {
        kind: 'sign',
        id: 'grain',
        x: 1,
        y: 4,
        text: 'Rice sacks from the floodplain, stamped with each farm’s mark.',
      },
    ],
  }),
);
