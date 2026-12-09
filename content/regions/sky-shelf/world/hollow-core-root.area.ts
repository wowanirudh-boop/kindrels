/**
 * Hollow core, the roots: the underside of the stone, wet and echoing. All DARK. A rubble gallery (walking habitat)
 * and a dig chamber (dig habitat, four dig spots). The east door climbs out to Undershore, west stair back up.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'hollow-core-root',
  regionId: 'sky-shelf',
  kind: 'underground',
  name: 'Hollow core: the roots',
  climate: 'coast',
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
    'xxfffffffxxxxxxqxxxxxxxxddddddddddxxxqxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxdd%dddd%ddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddddddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddd%ddddxxxxxx',
    'xxxxxxxxxxxxxqxxxxxxxxxxddddddddddxxxxxq',
    'xxxxxxxxxxxxxxxxxxxxxxxxdddd%dddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxqxxxxxxxxxxxxxxxqxxxxxxxxxxxxxxxx',
    'xqxxxxxxxxqxxxqxxxxqxxxxxxxxxxqxxxxxxxxx',
    'xxxxxxxxxqxxxxxqxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxqxxqxxqxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'to-heart', x: 3, y: 14, to: { areaId: 'hollow-core-heart', warpId: 'to-root' }, exit: 'right' },
    { id: 'underside', x: 37, y: 14, to: { areaId: 'undershore', warpId: 'underside-door' }, exit: 'left' },
  ],
  objects: [
    // TOWNLIFE: the route's story beat (content/regions/sky-shelf/world/townlife.ts).
    { kind: 'npc', id: 'lost-apprentice', x: 7, y: 12, facing: 'down' },
    { kind: 'dig', id: 'dig-1', x: 26, y: 18 },
    { kind: 'dig', id: 'dig-2', x: 29, y: 20 },
    { kind: 'dig', id: 'dig-3', x: 31, y: 18 },
    { kind: 'dig', id: 'dig-4', x: 28, y: 22 },
  ],
  habitats: [
    { habitatId: 'core-root-galleries', rect: [14, 6, 12, 6] },
    { habitatId: 'core-root-dig', rect: [24, 16, 10, 7] },
  ],
  spawn: { x: 4, y: 14, facing: 'right' },
});
