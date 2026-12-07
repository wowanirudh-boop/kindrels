/**
 * Starfall vault (track R3): a sealed vault under the observatory range, underground in the cold
 * climate. The old star charts are kept in the archive chamber (the region's clue site).
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'starfall-vault',
  regionId: 'starwell',
  kind: 'underground',
  name: 'Starfall vault',
  climate: 'cold',
  legend: STARWELL_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxuxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxffffffxxxxxxeeeeeeeeexxxxxxxxx',
    'xxffffffxxxxxxeeeeeeeeexxxxxxxxx',
    'xxffffffddddddeeeeeeeeexxxxxxxxx',
    'xxffffffddddddeeeeeeeeexxxxxxxxx',
    'xxffffffxxxxxxeeeeeeeeexxxxxxxxx',
    'xxxxxxxxxxxxxxeeeeeeeeexxxxxxxxx',
    'xxxxxxxxxxxxxxeeeeeeeeexxxxxxxxx',
    'xxxxxxxxxxxxxxeeeeeeeeexxxxxxxxx',
    'xxxxxxxxxxxxxxxxxddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxdd%ddddddd%dxxxxxxxx',
    'xxxxxxxxxxxxddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxdddd%dddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'vault-door', x: 4, y: 2, to: { areaId: 'observatory-range', warpId: 'vault-door' }, exit: 'down' },
  ],
  objects: [
    { kind: 'sign', id: 'vault-lintel', x: 6, y: 4, text: 'The charts are kept below. Bring a light.' },
    {
      kind: 'sign',
      id: 'star-chart-case',
      x: 18,
      y: 17,
      text: 'A flat case of old star charts, sealed against the damp.',
    },
    { kind: 'dig', id: 'dig-1', x: 14, y: 18 },
    { kind: 'dig', id: 'dig-2', x: 22, y: 18 },
    { kind: 'dig', id: 'dig-3', x: 16, y: 20 },
  ],
  habitats: [
    { habitatId: 'starfall-vault-chambers', rect: [14, 3, 9, 8] },
    { habitatId: 'starfall-vault-dig', rect: [12, 15, 12, 6] },
  ],
  spawn: { x: 4, y: 3, facing: 'down' },
});
