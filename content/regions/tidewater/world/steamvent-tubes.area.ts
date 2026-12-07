/**
 * The steam-vent tubes (track R1; world-regions draft §3.7): the third underground area, old lava tubes under
 * Cinderfen. A lit antechamber by the stair, then DARK tubes (the Glow Lantern): a vent chamber (walking
 * habitat), a flooded stretch (the Reed Skiff) and a dig room with four dig spots and the dig habitat.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'steamvent-tubes',
  regionId: 'tidewater',
  kind: 'underground',
  name: 'Steam-vent tubes',
  climate: 'hot',
  legend: TIDEWATER_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxc::::::::::cxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxc::::::::::cxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxffffffffxxxddxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxffffffffddddddddwwwddddddddddddddxxxx',
    'xxxffffffffddddddddwwwddddddddd%ddddxxxx',
    'xxxffffffffxxxxxxxxxxxxxxxdd%dddddddxxxx',
    'xxxffffffffxxxxxxxxxxxxxxxddddddddddxxxx',
    'xxxxxxuxxxxxxxxxxxxxxxxxxxddd%ddd%ddxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxddddddddddxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [{ id: 'vent-stair', x: 6, y: 19, to: { areaId: 'cinderfen', warpId: 'vent-door' }, exit: 'up' }],
  objects: [
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 7,
      y: 15,
      text: 'Warm air rises from the tubes. The way on is dark.',
    },
    { kind: 'dig', id: 'dig-1', x: 28, y: 17 },
    { kind: 'dig', id: 'dig-2', x: 31, y: 16 },
    { kind: 'dig', id: 'dig-3', x: 33, y: 19 },
    { kind: 'dig', id: 'dig-4', x: 29, y: 19 },
  ],
  habitats: [
    { habitatId: 'steamvent-chamber', rect: [14, 4, 12, 7] },
    { habitatId: 'steamvent-dig', rect: [26, 15, 10, 6] },
  ],
  spawn: { x: 6, y: 18, facing: 'up' },
});
