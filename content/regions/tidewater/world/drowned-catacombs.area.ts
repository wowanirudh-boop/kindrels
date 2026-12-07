/**
 * The drowned catacombs (track T21; world-regions draft §3.7): the slice's underground area,
 * under the delta between the mangrove and Stiltmoor. Only the antechamber is lit; the
 * galleries beyond are DARK and need the Glow Lantern. A flooded stretch needs the Reed Skiff.
 * The dig chamber south of the corridor has four dig spots (the Survey Pick lies in the
 * antechamber). The east stair climbs to Stiltmoor's north quarter, by the hall.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'drowned-catacombs',
  regionId: 'tidewater',
  kind: 'underground',
  name: 'Drowned catacombs',
  climate: 'coast',
  legend: TIDEWATER_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxuxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxdddddddxxx',
    'xxxxxxxxxxxxxxcdddddddcxxxxxxxdddddddxxx',
    'xxxxxxxxxxxxxxd:::::::dxxxxxxxddxxxxxxxx',
    'xxxxxxxxxxxxxxc:::::::cxxxxxxxddxxxxxxxx',
    'xxxxxxxxxxxxxxd:::::::dxxxxxxxddxxxxxxxx',
    'xxxxxxxxxxxxxxc:::::::cxxxxxxxddxxxxxxxx',
    'xxfffffffxxxxxd:::::::dxxxxxxxddxxxxxxxx',
    'xxfffffffxxxxxdddddddddxxxxxxxddxxxxxxxx',
    'xxfffffffddddddddddddddwwwwwddddxxxxxxxx',
    'xxfffffffddddddddddddddwwwwwddddxxxxxxxx',
    'xxfffffffxdddddddxxxxxxxxxxxxxxxxxxxxxxx',
    'xxfffffffxdddd%ddxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxuxxxxd%dddddxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxdddddddxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxdddddddxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxdd%dd%dxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxdddddddxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    {
      id: 'mangrove-stair',
      x: 5,
      y: 15,
      to: { areaId: 'rootwater-mangrove', warpId: 'catacomb-door' },
      exit: 'up',
    },
    {
      id: 'stiltmoor-stair',
      x: 36,
      y: 2,
      to: { areaId: 'stiltmoor', warpId: 'catacomb-stair' },
      exit: 'down',
    },
  ],
  objects: [
    { kind: 'item', id: 'pick', x: 3, y: 10, itemId: 'survey-pick' },
    { kind: 'sign', id: 'antechamber-sign', x: 7, y: 9, text: 'Beyond this chamber the galleries are dark.' },
    {
      kind: 'sign',
      id: 'mosaic-wall',
      x: 30,
      y: 3,
      text: 'A mosaic covers the wall: a star falling, and creatures changing shape around it.',
    },
    { kind: 'dig', id: 'dig-1', x: 11, y: 15 },
    { kind: 'dig', id: 'dig-2', x: 14, y: 14 },
    { kind: 'dig', id: 'dig-3', x: 12, y: 18 },
    { kind: 'dig', id: 'dig-4', x: 15, y: 18 },
  ],
  habitats: [
    { habitatId: 'drowned-catacombs-galleries', rect: [15, 5, 7, 5] },
    { habitatId: 'drowned-catacombs-dig', rect: [10, 13, 7, 7] },
  ],
  spawn: { x: 5, y: 14, facing: 'up' },
});
