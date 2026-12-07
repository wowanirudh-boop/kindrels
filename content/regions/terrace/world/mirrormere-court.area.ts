/**
 * The Mirrormere venue (track R2): the championship hall by the glacier lake, an arena ringed by
 * stands with the High Council's dais at the north end. Only the building and its door are built;
 * the championship itself is a later track's.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'mirrormere-court',
  regionId: 'terrace',
  kind: 'venue',
  name: 'Mirrormere venue',
  climate: 'cold',
  legend: TERRACE_LEGEND,
  ground: [
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBByyyyyyyyBBBBBBBBBBB',
    'BBzzzzzzzzzyyyyyyyyzzzzzzzzzBB',
    'BBzzzzzzzzzyyyyyyyyzzzzzzzzzBB',
    'BBzzzzzzzzzzzzzzzzzzzzzzzzzzBB',
    'BBzzzzzzzzzzzzzzzzzzzzzzzzzzBB',
    'BBzzBBzzzzzzzzzzzzzzzzzzBBzzBB',
    'BBzzBBzzzzzzzzzzzzzzzzzzBBzzBB',
    'BBzzBBzzzzzzzzzzzzzzzzzzBBzzBB',
    'BBzzBBzzzzzzzzzzzzzzzzzzBBzzBB',
    'BBzzBBzzzzzzzzzzzzzzzzzzBBzzBB',
    'BBzzBBzzzzzzzzzzzzzzzzzzBBzzBB',
    'BBzzBBzzzzzzzzzzzzzzzzzzBBzzBB',
    'BBzzBBzzzzzzzzzzzzzzzzzzBBzzBB',
    'BBzzzzzzzzzzzzzzzzzzzzzzzzzzBB',
    'BBzzzzzzzzzzzzzzzzzzzzzzzzzzBB',
    'BBzzzzzzzzzzzzzzzzzzzzzzzzzzBB',
    'BBzzzzzzzzzzzzzzzzzzzzzzzzzzBB',
    'BBBBBBBBBBBBBBBzBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBDBBBBBBBBBBBBBB',
  ],
  warps: [
    {
      id: 'court-entrance',
      x: 15,
      y: 21,
      to: {
        areaId: 'mirrormere',
        warpId: 'court-door',
      },
      exit: 'up',
    },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'venue-dais',
      x: 15,
      y: 7,
      text: 'The High Council dais.',
    },
  ],
  spawn: {
    x: 15,
    y: 18,
    facing: 'up',
  },
});
