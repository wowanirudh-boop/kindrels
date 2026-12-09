/**
 * Cinder Gate's mending house (track TOWNLIFE-iron-capital): a narrow village front room. The
 * healer's desk runs across the middle with the warm-water basin behind; the lift crews' bench
 * by the stove on the east, and a board of postcards from people who went on into the city.
 */
import { defineArea } from '../../../_lib';
import { mendingHouse } from './interiors';

export const AREA = defineArea(
  mendingHouse({
    town: 'cinder-gate',
    name: 'Cinder Gate',
    rows: [
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'WPffQQQffbW',
      'WffffffffpW',
      'WKKKKfKKKpW',
      'WffffffffpW',
      'WfmmmmmffpW',
      'WfmmmmmffSW',
      'WffffffffpW',
      'WWWWWDWWWWW',
    ],
    healer: { x: 5, y: 4 },
    folk: [
      { x: 1, y: 7, facing: 'right' },
      { x: 8, y: 5, facing: 'left' },
    ],
    coach: { x: 8, y: 7, facing: 'left' },
    signs: [
      { id: 'notice', x: 1, y: 5, text: 'Rest is free. If your team falls in battle, you wake up here.' },
      {
        id: 'postcards',
        x: 9,
        y: 3,
        text: 'Postcards pinned in rows. “Made it to the Ward.” “Got work at the docks.” “Write soon.”',
      },
    ],
  }),
);
