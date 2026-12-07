/**
 * Hollow core, the heart: the stone's frozen centre, crystal-veined. All DARK. A rubble gallery (walking habitat) and
 * a dig chamber (dig habitat, four dig spots). West stair up, east stair down.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'hollow-core-heart',
  regionId: 'sky-shelf',
  kind: 'underground',
  name: 'Hollow core: the heart',
  climate: 'cold',
  legend: SKY_SHELF_LEGEND,
  ground: [
    'xxxxxqxxxxxxxxxxxxxxxxxxxxxxxxqxxxxxxxxx',
    'qxxxxxxxxxxxxxxxxxxxxxxxxxqxxxxxxxxxxxqx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxqxxxxqxxxxxxxxxxxxxxxxxxqxxx',
    'xxxxxxxxxxxqxxxxxxxxxxxxxxxxxxqxxxxxxxxx',
    'xxxxxxxxxxxxxxxxqxxxxxxxxqxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxqxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxqxx',
    'xxxqqxxxxxxxxx::::::::::::xxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxqx',
    'xxfffffffxxxxx::::dd::::::xxxxxxxxxxxxxx',
    'xxfffffffxxxxxxxxxddxxxxxxxxxxxxxxxxxxxx',
    'xxfffffffdddddddddddddddddddddddddddddxx',
    'xxfffffffdddddddddddddddddddddddddddddxx',
    'xxfffffffdddddddddddddddddddddddddddddxx',
    'xxfffffffxxxxxxxxxxxxxxxddddddddddxxxxxx',
    'xxfffffffxxxxxxqxxxxxxxxdd%dddd%ddxxxqxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddddddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddd%ddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddddddddxxxxxx',
    'xxxxxxxxxxxxxqxxxxxxxxxxddd%ddddddxxxxxq',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddddddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxqxxxxxxxxxxxxxxxqxxxxxxxxxxxxxxxx',
    'xqxxxxxxxxqxxxqxxxxqxxxxxxxxxxqxxxxxxxxx',
    'xxxxxxxxxqxxxxxqxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxqxxqxxqxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'to-upper', x: 3, y: 14, to: { areaId: 'hollow-core-upper', warpId: 'to-heart' }, exit: 'right' },
    { id: 'to-root', x: 37, y: 14, to: { areaId: 'hollow-core-root', warpId: 'to-heart' }, exit: 'left' },
  ],
  objects: [
    { kind: 'dig', id: 'dig-1', x: 26, y: 17 },
    { kind: 'dig', id: 'dig-2', x: 29, y: 19 },
    { kind: 'dig', id: 'dig-3', x: 31, y: 17 },
    { kind: 'dig', id: 'dig-4', x: 27, y: 21 },
  ],
  habitats: [
    { habitatId: 'core-heart-galleries', rect: [14, 6, 12, 6] },
    { habitatId: 'core-heart-dig', rect: [24, 16, 10, 7] },
  ],
  spawn: { x: 4, y: 14, facing: 'right' },
});
