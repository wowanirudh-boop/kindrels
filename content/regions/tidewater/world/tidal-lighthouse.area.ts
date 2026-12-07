/**
 * The tidal lighthouse (track R1): the delta's lighthouse, an interior landmark. One room with the great lamp
 * on its dais; a story hook lives here.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'tidal-lighthouse',
  regionId: 'tidewater',
  kind: 'interior',
  name: 'Tidal lighthouse',
  legend: TIDEWATER_LEGEND,
  ground: [
    '||||||||||||||',
    '||||||||||||||',
    '||oooooooooo||',
    '||oooooooooo||',
    '||ooovvvvooo||',
    '||ooovvvvooo||',
    '||ooovvvvooo||',
    '||ooovvvvooo||',
    '||oooooooooo||',
    '||oooooooooo||',
    '||oooooooooo||',
    '||oooooooooo||',
    '|oooooooooooo|',
    '||oooooooooo||',
    '||||||oo||||||',
    '|||||||D||||||',
  ],
  warps: [
    {
      id: 'entrance',
      x: 7,
      y: 15,
      to: { areaId: 'eveningtide-flats', warpId: 'lighthouse-door' },
      exit: 'up',
    },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'lamp-sign',
      x: 6,
      y: 9,
      text: 'The great lamp. The tide tables are chalked on the wall.',
    },
  ],
  spawn: { x: 7, y: 14, facing: 'up' },
});
