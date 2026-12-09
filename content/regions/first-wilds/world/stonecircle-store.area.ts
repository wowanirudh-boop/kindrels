/** Stonecircle's store (track TOWNLIFE-first-wilds): a camp supply hall, sacks and shelves along the walls, the counter short and to the east. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('stonecircle', 'Stonecircle', {
    floor: 'f',
    rows: [
      'WWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWW',
      'WSSfffffffSSSSW',
      'WfffffffffffffW',
      'WPfffffkkk1kkkW',
      'WfffffffffffffW',
      'W6ffmmmff2fffSW',
      'WfffmmmffffffSW',
      'W5ffffffffffffW',
      'WWWWWWWWWWDWWWW',
    ],
    people: [{ id: 'stonecircle-supply-runner', facing: 'right' }],
  }),
);
