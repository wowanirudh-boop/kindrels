/**
 * The Portwatch lighthouse keeper's room (track TOWNLIFE-iron-capital): the round stone base of
 * the tower. The lamp's clockwork fills the north wall, the stair winds up to the lamp, and the
 * keeper's desk holds the logbook of every ship that came in, the grey hulls among them.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'portwatch-lighthouse',
    name: 'Lighthouse',
    rows: [
      'WWWWWWWWWWW',
      'WWuMMMMMWWW',
      'WvvMMMMMvvW',
      'WvvvvvvvvvW',
      'WKKvvvvvvKW',
      'WvvvvvvvvvW',
      'WovvvvvvvoW',
      'WvvvvvvvvvW',
      'WWWWWDWWWWW',
    ],
    back: { areaId: 'portwatch', warpId: 'lighthouse-door' },
    people: [{ id: 'lighthouse-keeper', x: 4, y: 3, facing: 'down' }],
    signs: [
      {
        id: 'logbook',
        x: 1,
        y: 5,
        text: 'Logbook of arrivals: “Coal barge. Mail boat. Grey hull. Grey hull. Grey hull. No names given.”',
      },
      {
        id: 'lamp-works',
        x: 8,
        y: 2,
        text: 'The lamp’s clockwork ticks. A brass plate reads: “Wind at dusk. Trim at midnight.”',
      },
    ],
  }),
);
