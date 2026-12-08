/**
 * Mirrormere (track R2): the lakeside town on the north shore of the glacier lake, below the
 * championship venue. The venue's great door opens on the north side of the square.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'mirrormere',
  regionId: 'terrace',
  kind: 'town',
  name: 'Mirrormere',
  climate: 'cold',
  legend: TERRACE_LEGEND,
  ground: [
    '############################################',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnLLLLLLLLLLLLLLLLnnnnnnnnnnnnn#',
    '#nnHHHHHHnnnnnLLLLLLLLLLLLLLLLnnnnnHHHHHHnn#',
    '#nnHHHHHHnnnnnLLLLLLLLLLLLLLLLnnnnnHHHHHHnn#',
    '#nnHHHHHHnnnnnLLLLLLLLLLLLLLLLnnnnnHHHHHHnn#',
    '#nnHHHHHHnn#nnLLLLLLLLDLLLLLLLnnnnnHHHHHHnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnn#nnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnn____________________________nnnnnnn#',
    '#nnnnnnn____________________________nnnnnnn#',
    '#nnnnnnn____________________________nnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnnnnnnnnnnnn#',
    '#nnnniiiiiiiiiinnnnn____niiiiiinnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnnnnnnnnnnnn#',
    '#nnnHHHHHnnnnnnnnnnn____nnnnnnnnnHHHHHnnnnn#',
    '#nnnHHHHHnnnnnnnnnnn____nnnn#nnnnHHHHHnnnnn#',
    '#nnnHHHHHnnnnnnnnnnn____nnnnnnnnnHHHHHnnnnn#',
    '#nnnHHHHHnnnnnnnnnnn____nnnnnnnnnHHHHHnnnnn#',
    '#nnnnnnn#nnnnHHHHHnn____nnHHHHHnnnnnnnnnnnn#',
    '#nn#nnnnnnnnnHHHHHnn____nnHHHHHnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnHHHHHnn____nnHHHHHnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnHHHHHnn____nnHHHHHnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnn#nnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnn____nnnnnnnnnnnnnnnnnnn#',
    '####################____####################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '              rrrrrrrrrrrrrrrr              ',
    '   rrrrrr     rrrrrrrrrrrrrrrr     rrrrrr   ',
    '   rrrrrr     rrrrrrrrrrrrrrrr     rrrrrr   ',
    '   rrrrrr     rrrrrrrrrrrrrrrr     rrrrrr   ',
    '   rrrrrr     rrrrrrrrrrrrrrrr     rrrrrr   ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '    rrrrr                        rrrrr      ',
    '    rrrrr                        rrrrr      ',
    '    rrrrr                        rrrrr      ',
    '                                            ',
    '             rrrrr        rrrrr             ',
    '             rrrrr        rrrrr             ',
    '             rrrrr        rrrrr             ',
    '             rrrrr        rrrrr             ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    {
      id: 'court-door',
      x: 22,
      y: 6,
      to: {
        areaId: 'mirrormere-court',
        warpId: 'court-entrance',
      },
      exit: 'down',
    },
  ],
  seams: [
    {
      edge: 'down',
      areaId: 'glacier-lake',
      offset: 18,
      range: [20, 24],
    },
  ],
  objects: [
    // Track NPC-REGION: a hidden find in the corner.
    pickup(42, 1, 'deep-salve', { hidden: true }),
    // Townsfolk (track ENTRY-terrace). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-terrace, `content/_lib/services.ts`).
    { kind: 'sign', id: 'lake-sign', x: 24, y: 16, text: 'South: the glacier lake and the ice caves.' },
    { kind: 'npc', id: 'ice-fisher', x: 5, y: 9, facing: 'down' },
    { kind: 'npc', id: 'skater', x: 38, y: 8, facing: 'down', wander: { radius: 3 } },
    { kind: 'npc', id: 'snow-sweeper', x: 5, y: 13, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'court-fan', x: 27, y: 9, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'glacier-guide', x: 40, y: 13, facing: 'left' },
    { kind: 'npc', id: 'tea-brewer', x: 17, y: 27, facing: 'up', wander: { radius: 2 } },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 22,
      y: 28,
      text: 'Mirrormere.',
    },
    {
      kind: 'sign',
      id: 'venue-sign',
      x: 20,
      y: 7,
      text: 'Mirrormere venue.',
    },
  ],
  spawn: {
    x: 21,
    y: 28,
    facing: 'up',
  },
});

/** The mending house and the store (track WD-terrace, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 4, y: 18 },
  store: { x: 33, y: 18 },
});
