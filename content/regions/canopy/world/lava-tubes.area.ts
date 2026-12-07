/**
 * The lava tubes (track R5): the caldera's underground. The lit mouth chamber is joined to Caldera Rim;
 * a dark tube runs east past the rubble gallery (walk habitat) and a dig chamber (four spots) to the vent
 * stair up into Sunspire. All of it beyond the mouth needs the Glow Lantern. Levels [540, 620].
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'lava-tubes',
  regionId: 'canopy',
  kind: 'underground',
  name: 'Lava tubes',
  climate: 'hot',
  legend: CANOPY_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxeeeeeeeeiexx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxeeeeeeeeeexx',
    'xxxxxxxxxxxxxxxxxxooooooooooooxxxxxxeexxxxxx',
    'xxxxxxxxxxxxxxxxxxooooooooooooxxxxxxeexxxxxx',
    'xxxllxxxxxxxxxxxxxoooooooollooxxxxxxeexxxxxx',
    'xxxllxxxxxxxxxxxxxoooooooollooxxxxxxeexxxxxx',
    'xxxllxxxxxxxxxxxxxooooooooooooxxxxxxeexxxxxx',
    'xxxllxxxxxxxxxxxxxooooooooooooxxxxxxeexxxxxx',
    'xxffffffffxxxxxxxxooooooooooooxxxxxxeexxxxxx',
    'xxffffffffxxxxxxxxooooooooooooxxxxxxeexxxxxx',
    'xxffffffffeeeeeeeeooooooooooooeeeeeeeeeexxxx',
    'xxffffffffeeeeeeeeooooooooooooeeeeeeeeeexxxx',
    'xxffffffffxxxxxxxxooooooooooooxxxxeexxxxxxxx',
    'xxffffffffxxxxxxxxooooooooooooxxxxeexxxxxxxx',
    'xxfffiffffxxxxxxxxxxxxeexxxxxxxxxxeexxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxeexxxxxxxxxxeexxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxeexxxxxxxxxxeexxxxxxxx',
    'xxxxxxxxxxxxxxeeeeeeeeeeeeeexxxxxxeexxxxxxxx',
    'xxxxxxxxxxxxxxeeeeeeeeeeeeeexxxxxxeexxxxxxxx',
    'xxxxxxxxxxxxxxee%eeeeeee%eeexxxxxxeexxxxxxxx',
    'xxxxxxxxxxxxxxeeeeee%eeeeeeexxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxeeeeeeeeeeee%exxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'rim-mouth', x: 5, y: 16, to: { areaId: 'caldera-rim', warpId: 'tube-mouth' }, exit: 'up' },
    { id: 'sunspire-vent', x: 40, y: 2, to: { areaId: 'sunspire', warpId: 'vent-stair' }, exit: 'down' },
  ],
  objects: [
    { kind: 'dig', id: 'dig-1', x: 16, y: 21 },
    { kind: 'dig', id: 'dig-2', x: 20, y: 22 },
    { kind: 'dig', id: 'dig-3', x: 24, y: 21 },
    { kind: 'dig', id: 'dig-4', x: 26, y: 23 },
    { kind: 'sign', id: 'mouth-sign', x: 8, y: 12, text: 'Warm air rises from the east.' },
  ],
  habitats: [
    { habitatId: 'lava-tubes-gallery', rect: [18, 4, 12, 12] },
    { habitatId: 'lava-tubes-dig', rect: [14, 19, 14, 5] },
  ],
  spawn: { x: 5, y: 15, facing: 'up' },
});
