/**
 * Crater core (track R3): the meteor crater's lava tubes, underground in the hot climate. Two doors
 * to Ember Fields: the rim door in the north-east and the vent door in the south-west. The tubes
 * are dark (Glow Lantern); the dig chamber has five dig spots.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'crater-core',
  regionId: 'starwell',
  kind: 'underground',
  name: 'Crater core',
  climate: 'hot',
  legend: STARWELL_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxuxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxffffffxxxxxxxxeeeeeeeeeexxxxxxxxxxxxxx',
    'xxffffffxxxxxxxxeeeeeeeeeexxxxxxxxxxxxxx',
    'xxffffffddddddddeeeelleeeexxxxxxdddddxxx',
    'xxffffffddddddddeeeelleeeedddddddddddxxx',
    'xxffffffxxxxxxxxeeeeeeeeeedddddddddddxxx',
    'xxxxxxxxxxxxxxxxeeeeeeeeeexxxxxxdddddxxx',
    'xxxxxxxxxxxxxxxxeeeeeeeeeexxxxxxdddddxxx',
    'xxxxxxxxxxxxxxxxeeeeeeeeeexxxxxxdddddxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxdddddxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxdddddxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxuxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxddddddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxddddd%ddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxdd%dddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxdddddddd%dddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxddddddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxddd%dddddd%dxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxddddddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'rim-door', x: 4, y: 1, to: { areaId: 'ember-fields', warpId: 'rim-door' }, exit: 'down' },
    { id: 'vent-door', x: 34, y: 12, to: { areaId: 'ember-fields', warpId: 'vent-door' }, exit: 'up' },
  ],
  objects: [
    { kind: 'sign', id: 'core-sign', x: 6, y: 3, text: 'The tubes below are dark and hot.' },
    { kind: 'dig', id: 'dig-1', x: 16, y: 18 },
    { kind: 'dig', id: 'dig-2', x: 19, y: 17 },
    { kind: 'dig', id: 'dig-3', x: 22, y: 19 },
    { kind: 'dig', id: 'dig-4', x: 17, y: 21 },
    { kind: 'dig', id: 'dig-5', x: 24, y: 21 },
  ],
  habitats: [
    { habitatId: 'crater-core-tubes', rect: [16, 2, 10, 8] },
    { habitatId: 'crater-core-dig', rect: [14, 16, 12, 7] },
  ],
  spawn: { x: 4, y: 2, facing: 'down' },
});
