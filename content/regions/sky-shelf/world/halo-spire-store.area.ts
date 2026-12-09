/** Halo Spire's store (track TOWNLIFE-sky-shelf): its own plan, a shopper, a regular and a local detail. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'halo-spire',
    name: 'Halo Spire',
    tint: { floor: 0xe8e8f4, wall: 0xb0a8d0, mat: 0x7a5ab0 },
    ground: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WcSSfffffSScW',
      'WfffffffffffW',
      'WkkkkkfkkkkkW',
      'WfffffffffffW',
      'WIfffffffffIW',
      'WfffffffffffW',
      'WWWWWWDWWWWWW',
    ],
    clerk: { x: 6, y: 4 },
    shopper: { x: 3, y: 7, facing: 'up' },
    regular: { x: 9, y: 5, facing: 'left' },
    notice: { x: 1, y: 5 },
    detail: {
      id: 'price-card',
      x: 10,
      y: 7,
      text: 'Price card: “Championship week. Prices as posted. No haggling.”',
    },
  }),
);
