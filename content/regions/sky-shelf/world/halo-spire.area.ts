/**
 * Halo Spire: the championship venue, a plaza under a tall spire at the top of the shelf. The wind lift from
 * the Shattered Isle arrives on the south pad. The venue gate is a silent hook for the championship (later track).
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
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
    '^^^#oooooo....................oooo.o#^^^',
    '^^^^#oo.oo....................oo.oooo^^^',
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
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'bracket-clerk', x: 22, y: 14, facing: 'down' },
    pickup(36, 16, 'deep-salve', { hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 12, y: 12, text: 'Halo Spire.' },
    { kind: 'npc', id: 'venue-gate', x: 19, y: 11, facing: 'up' },
    { kind: 'npc', id: 'arrival-warden', x: 24, y: 20, facing: 'up' },
    { kind: 'npc', id: 'spire-scholar', x: 12, y: 18, facing: 'down' },
    { kind: 'npc', id: 'snow-sweeper', x: 28, y: 9, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'wind-reader', x: 34, y: 10, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'old-veteran', x: 15, y: 20, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'lift-lineman', x: 25, y: 23, facing: 'up' },
  ],
  spawn: { x: 20, y: 23, facing: 'up' },
});

/** The mending house and the store (track WD-sky-shelf, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 11 }, store: { x: 32, y: 11 } });
