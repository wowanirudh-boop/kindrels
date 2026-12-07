/**
 * Halo Spire: the championship venue, a plaza under a tall spire at the top of the shelf. The wind lift from
 * the Shattered Isle arrives on the south pad. The venue gate is a silent hook for the championship (later track).
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'halo-spire',
  regionId: 'sky-shelf',
  kind: 'venue',
  name: 'Halo Spire',
  climate: 'cold',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^LLLLLLLLLLLLLL^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^LLLLLLLLLLLLLLo^^^^^^^^^^^^',
    '^^^^^^^^^^^ooLLLLLLLLLLLLLLoo#^^^^^^^^^^',
    '^^^^^^^^^ooooLLLLLLLLLLLLLLooo#o^^^^^^^^',
    '^^^^^^^^oo#ooLLLLLLLLLLLLLLooooooo^^^^^^',
    '^^^^^^^ooooooLLLLLLLLLLLLLL#oooooo^^^^^^',
    '^^^^^^oooo...LLLLLLLDLLLLLL...ooooo^^^^^',
    '^^^^^ooo#o....................oooooo^^^^',
    '^^^^#ooooo....................oooooo^^^^',
    '^^^^oooooo....................ooooooo^^^',
    '^^^HHHHooo....................oooHHHH^^^',
    '^^^HHHHooo....................oooHHHH^^^',
    '^^^HDHHooo....................#ooHDHHo^^',
    '^^^#.ooooo....................oooo.o#^^^',
    '^^^^#ooooo....................ooooooo^^^',
    '^^^^oooooo....................o#ooooo^^^',
    '^^^^#ooooo....................oooooo^^^^',
    '^^^^^ooooo....................oooo#^^^^^',
    '^^^^^ooooo....................oooooo^^^^',
    '^^^^^^^ooo....................ooooo^^^^^',
    '^^^^^^^o#ooooooooooo..oooooooo#oo^^^^^^^',
    '^^^^^^^^^ooooooooooo..oooooooooo^^^^^^^^',
    '^^^^^^^^^^^ooooooYYY..YYooooo#^^^^^^^^^^',
    '^^^^^^^^^^^^^ooooYYY..YYooo^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^YYY..YY^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^YYYYYYY^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'lift-shatter', x: 20, y: 26, to: { areaId: 'shattered-isle', warpId: 'lift-halo' }, exit: 'up' },
  ],
  objects: [
    { kind: 'sign', id: 'town-sign', x: 12, y: 12, text: 'Halo Spire.' },
    { kind: 'npc', id: 'venue-gate', x: 19, y: 11, facing: 'up' },
    { kind: 'npc', id: 'arrival-warden', x: 24, y: 20, facing: 'up' },
  ],
  spawn: { x: 20, y: 23, facing: 'up' },
});
