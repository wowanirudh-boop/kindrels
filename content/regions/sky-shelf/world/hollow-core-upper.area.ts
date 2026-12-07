/**
 * Hollow core, upper galleries: the stone's hollow core under the equatorial islands (world-regions draft §3.7).
 * The mouth and its antechamber are lit; the galleries beyond are DARK (the Glow Lantern). A rubble gallery holds
 * the walking habitat, a dig chamber with four dig spots the dig habitat. The east stair goes deeper.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'hollow-core-upper',
  regionId: 'sky-shelf',
  kind: 'underground',
  name: 'Hollow core: upper galleries',
  climate: 'hot',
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
    'xxxxxxxxxxxxxxxxxxxxxxxxdddd%dddddxxxxxx',
    'xxxxxxxxxxxxxqxxxxxxxxxxddddddd%ddxxxxxq',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddddddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxqxxxxxxxxxxxxxxxqxxxxxxxxxxxxxxxx',
    'xqxxxxxxxxqxxxqxxxxqxxxxxxxxxxqxxxxxxxxx',
    'xxxxxxxxxqxxxxxqxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxqxxqxxqxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'mouth', x: 3, y: 14, to: { areaId: 'kiln-atoll', warpId: 'core-mouth' }, exit: 'right' },
    { id: 'to-heart', x: 37, y: 14, to: { areaId: 'hollow-core-heart', warpId: 'to-upper' }, exit: 'left' },
  ],
  objects: [
    { kind: 'dig', id: 'dig-1', x: 26, y: 18 },
    { kind: 'dig', id: 'dig-2', x: 28, y: 20 },
    { kind: 'dig', id: 'dig-3', x: 31, y: 18 },
    { kind: 'dig', id: 'dig-4', x: 31, y: 21 },
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 6,
      y: 12,
      text: 'Beyond this chamber the galleries are dark.',
    },
  ],
  habitats: [
    { habitatId: 'core-upper-galleries', rect: [14, 6, 12, 6] },
    { habitatId: 'core-upper-dig', rect: [24, 16, 10, 7] },
  ],
  spawn: { x: 4, y: 14, facing: 'right' },
});
