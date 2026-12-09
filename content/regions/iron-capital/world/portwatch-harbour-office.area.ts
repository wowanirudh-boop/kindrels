/**
 * The Portwatch harbour office (track TOWNLIFE-iron-capital): every ship that leaves files its
 * course here. Filing cabinets on the back wall, desks stacked with course sheets, and a long
 * counter where the clerk stamps them. The Iron Fleet filed too; that sheet matters later.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'portwatch-harbour-office',
    name: 'Harbour office',
    rows: [
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WSSSfffSSSSfW',
      'WfffffffffffW',
      'WKKfKKfKKfffW',
      'WfffffffffffW',
      'WfkkkkkkkfffW',
      'WfffffffffffW',
      'WmmmmmfffffpW',
      'WWWWWWDWWWWWW',
    ],
    back: { areaId: 'portwatch', warpId: 'office-door' },
    people: [{ id: 'harbour-clerk', x: 5, y: 5, facing: 'down' }],
    signs: [
      { id: 'course-sign', x: 10, y: 3, text: 'Every ship files its course.' },
      {
        id: 'filings',
        x: 3,
        y: 3,
        text: 'Course filings, stacked by tide. The grey hulls’ sheets carry a Ministry stamp.',
      },
    ],
  }),
);
