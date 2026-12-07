/**
 * The monastery cellars (track R2; underground): lit antechamber with the Survey Pick, then dark
 * corridors (the Glow Lantern): a rubble gallery (walking habitat), a dig chamber with four dig
 * spots, a clue chamber at the east end and a stair up to Cloudwood.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'monastery-cellars',
  regionId: 'terrace',
  kind: 'underground',
  name: 'Monastery cellars',
  climate: 'forest',
  legend: TERRACE_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxuxxx',
    'xxxxxxxxxxxxxx:::::::::xxxxxxxxxxxxdddxx',
    'xxxxxxxxxxxxxx:::::::::xxxxxxxxxxxxdddxx',
    'xxxxxxxxxxxxxx:::::::::xxxxxxxxxxxxdddxx',
    'xxxxxxxxxxxxxx:::::::::xxxddddddddddddxx',
    'xxxxxxxxxxxxxx:::::::::xxxddddddddddddxx',
    'xxxxxxxxxxxxxx:::::::::xxxddddddddddddxx',
    'xxfffffffxxxxxxxxddxxxxxxxddddddddddddxx',
    'xxfffffffxxxxxxxxddxxxxxxxddddddddddddxx',
    'xxfffffffddddddddddddddddddddddddddddxxx',
    'xxfffffffddddddddddddddddddddddddddddxxx',
    'xxfffffffxxddxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxfffffffdddddddddxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxuxxxd%dddddddxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxdddd%ddddxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxdddddddddxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxdddddddddxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxdd%dddd%dxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxdddddddddxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    {
      id: 'cellar-stair',
      x: 5,
      y: 15,
      to: {
        areaId: 'mistcloister',
        warpId: 'cellar-door',
      },
      exit: 'up',
    },
    {
      id: 'hatch-stair',
      x: 36,
      y: 2,
      to: {
        areaId: 'cloudwood',
        warpId: 'cellar-hatch',
      },
      exit: 'down',
    },
  ],
  objects: [
    {
      kind: 'item',
      id: 'pick',
      x: 3,
      y: 10,
      itemId: 'survey-pick',
    },
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 7,
      y: 9,
      text: 'Beyond this chamber the cellars are dark.',
    },
    {
      kind: 'dig',
      id: 'dig-1',
      x: 10,
      y: 15,
    },
    {
      kind: 'dig',
      id: 'dig-2',
      x: 13,
      y: 16,
    },
    {
      kind: 'dig',
      id: 'dig-3',
      x: 11,
      y: 19,
    },
    {
      kind: 'dig',
      id: 'dig-4',
      x: 16,
      y: 19,
    },
    {
      kind: 'sign',
      id: 'clue-site',
      x: 30,
      y: 8,
      text: 'The inner cellar.',
    },
  ],
  habitats: [
    {
      habitatId: 'cellar-galleries',
      rect: [14, 3, 9, 6],
    },
    {
      habitatId: 'cellar-dig',
      rect: [9, 14, 9, 7],
    },
  ],
  spawn: {
    x: 5,
    y: 14,
    facing: 'up',
  },
});
