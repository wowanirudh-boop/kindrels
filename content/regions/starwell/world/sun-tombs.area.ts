/**
 * Sun tombs (track R3; world-regions draft §3.7): the first underground area. A lit antechamber
 * (the Survey Pick), dark galleries (Glow Lantern), a dig chamber with five dig spots and the
 * guardian's chamber, whose stair climbs to Salt Lake Shore. Entered from Glass Dunes.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'sun-tombs',
  regionId: 'starwell',
  kind: 'underground',
  name: 'Sun tombs',
  climate: 'arid',
  legend: STARWELL_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxffffffffxxxxxeeeeeeeeexxxxxxdddddx',
    'xxffffffffxxxxxeeeeeeeeexxxxxxdddddx',
    'xxffffffffdddddeeeeeeeeexxxxxxdddddx',
    'xxffffffffdddddeeeeeeeeedddddddddddx',
    'xxffffffffxxxxxeeeeeeeeedddddddddddx',
    'xxffffffffxxxxxeeeeeeeeexxxxxxdddddx',
    'xxffffffffxxxxxeeeeeeeeexxxxxxdddddx',
    'xxxxxuxxxxxxxxxeeeeeeeeexxxxxxdddddx',
    'xxxxxxxxxxxxxxxxxxxddxxxxxxxxxdddddx',
    'xxxxxxxxxxxxxxxxxxxddxxxxxxxxxdddddx',
    'xxxxxxxxxxxxxxxxxxxddxxxxxxxxxdddddx',
    'xxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxuxxx',
    'xxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxddddddddddxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxddddd%ddddxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxdd%ddddd%dxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxddddddddddxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxddddddd%ddxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxddd%ddddddxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxddddddddddxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'dunes-door', x: 5, y: 10, to: { areaId: 'glass-dunes', warpId: 'tomb-door' }, exit: 'up' },
    { id: 'shore-stair', x: 32, y: 14, to: { areaId: 'salt-lake-shore', warpId: 'tomb-stair' }, exit: 'up' },
  ],
  objects: [
    { kind: 'item', id: 'pick', x: 3, y: 4, itemId: 'survey-pick' },
    { kind: 'sign', id: 'antechamber-sign', x: 7, y: 4, text: 'Beyond this chamber the galleries are dark.' },
    { kind: 'sign', id: 'guardian-dais', x: 32, y: 5, text: 'A broad dais, scored by great claws.' },
    { kind: 'dig', id: 'dig-1', x: 17, y: 18 },
    { kind: 'dig', id: 'dig-2', x: 20, y: 17 },
    { kind: 'dig', id: 'dig-3', x: 22, y: 20 },
    { kind: 'dig', id: 'dig-4', x: 18, y: 21 },
    { kind: 'dig', id: 'dig-5', x: 23, y: 18 },
  ],
  habitats: [
    { habitatId: 'sun-tombs-galleries', rect: [15, 3, 9, 8] },
    { habitatId: 'sun-tombs-dig', rect: [15, 16, 10, 7] },
  ],
  spawn: { x: 5, y: 9, facing: 'up' },
});
