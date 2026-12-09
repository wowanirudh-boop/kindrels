/**
 * Upriver Mill's store: rope, hooks and grain sacks, the counter on the right, and a rope coiler
 * by the door.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'upriver-mill',
    name: 'Upriver Mill',
    ground: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WxxxwwwwwwSSSSW',
      'WwwwwwwwwwwwwwW',
      'WwwwwkkkwkkkkkW',
      'WwwwwwwwwwwwwwW',
      'WxwwwwwwwwwwwwW',
      'WxxwwwwwwwwwwwW',
      'WWWWWWWWDWWWWWW',
    ],
    clerk: { x: 8, y: 4 },
    shopper: { x: 3, y: 5, facing: 'right' },
    notice: { x: 13, y: 6, text: 'Climbers: buy salves here. Nobody sells them up the pass.' },
    colors: { W: 0xd8c8a8 },
    extra: [{ kind: 'npc', id: 'rope-coiler', x: 2, y: 3, facing: 'down' }],
  }),
);
