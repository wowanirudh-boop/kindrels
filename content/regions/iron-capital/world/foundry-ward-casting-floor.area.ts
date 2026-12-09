/**
 * The Great Foundry's casting floor (track TOWNLIFE-iron-capital): the landmark room behind the
 * foundry door on the ring. A molten channel runs from the furnace mouth across the hall and
 * down into the moulds; the pour machinery stands along the walls, ore waits by the crane, and
 * the foreman keeps the shift board by the door. Draw week shows on the board: fewer names,
 * longer shifts.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'foundry-ward-casting-floor',
    name: 'Great Foundry casting floor',
    rows: [
      'BBBBBBBBBBBBBBBBBB',
      'BBBBBBBBBBBBBBBBBB',
      'BLbeeMMeeeeeMMeebB',
      'BeeeeeeeeeeeeeeeeB',
      'BCnnnnnnnnnnneeeOB',
      'BeeeeeeeeeeeneeeOB',
      'BeMMeeeeeeeeneeeeB',
      'BeeeeeeiieeeneeeeB',
      'BeOOeeeeeeeennneMB',
      'BeeeeeeeeeeeeeeeeB',
      'BeeeeeeeeeeeeeeeeB',
      'BBBBBBBBDBBBBBBBBB',
    ],
    back: { areaId: 'foundry-ward', warpId: 'casting-floor-door' },
    people: [
      { id: 'casting-foreman', x: 9, y: 9, facing: 'down' },
      { id: 'casting-pourer', x: 14, y: 6, facing: 'left' },
    ],
    signs: [
      {
        id: 'shift-board',
        x: 6,
        y: 10,
        text: 'Shift board. Draw week: day shift doubled. Names crossed out in red chalk.',
      },
      {
        id: 'mould-plate',
        x: 15,
        y: 3,
        text: 'Brass plate: “Cast here: the rails of the capital metro.”',
      },
    ],
    legend: { n: { tile: 'lava', flags: ['SOLID'], color: 0xe0602a } },
  }),
);
