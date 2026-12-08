/** Wayhearth's store (track TOWNLIFE-first-wilds): a small trading post for people just through the gate, with the quartermaster's spare crates by the door. */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom('wayhearth', 'Wayhearth', {
    floor: 'f',
    rows: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WSSSfffSSSW',
      'WfffffffffW',
      'Wkkkk1kkkkW',
      'WfffffffffW',
      'WK6fffff2fW',
      'WKffmmmfffW',
      'W5ffffffffW',
      'WWWWWDWWWWW',
    ],
    people: [{ id: 'wayhearth-store-porter', facing: 'right' }],
  }),
);
