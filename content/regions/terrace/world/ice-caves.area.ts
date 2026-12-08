/**
 * The ice caves (track R2; underground): a lit antechamber, dark ice corridors, a rubble gallery
 * (walking habitat), a flooded stretch (the Reed Skiff) and, beyond it, a deep chamber with four
 * dig spots and the stair to Glacier Lake.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'ice-caves',
  regionId: 'terrace',
  kind: 'underground',
  name: 'Ice caves',
  climate: 'cold',
  legend: TERRACE_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxZZZZZZZZZZZZZZxxxx',
    'xxxxxxxxxxQQQQQQQQQQxxxxxxxxxxZZZOZZZZZZ%ZZZxxxx',
    'xxxxxxxxxxQQQQQQQQQQxxxxxxxxxxZZ%ZZZZZZZZZZZxxxx',
    'xxxxxxxxxxQQQQQQQQQQxxxxxxxxxxZZZZZZ%ZZZZZZZxxxx',
    'xxxxxxxxxxQQQQQQQQQQxxxxxxxxxxZZZZZZZZZZZZZZxxxx',
    'xxxxxxxxxxQQQQQQQQQQxxxxxxxxxxZZZZZZZZZZZOZZxxxx',
    'xxxxxxxxxxQQQQQQQQQQxxxxxxxxxxZZZZZZZZ%ZZZZZxxxx',
    'xxxxxxxxxxQQQQQQQQQQxxxxxxxxxxZZZZZOZZZZZZZZxxxx',
    'xxxxxxxxxxxxxxZZxxxxxxxxxxxxxxZZZZZZZZZZZZZZxxxx',
    'xxfffffffxxxxxZZxxxxxxxxxxxxxxxxxZZxxxxxxxxxxxxx',
    'xxfffffffxxxxxZZxxxxxxxxxxxxxxxxxZZxxxxxxxxxxxxx',
    'xxfffffffZZZZZZZZZZZZZZwwwwwZZZZZZZZZZZZZZZZxxxx',
    'xxfffffffZZZZZZZZZZZZZZwwwwwZZZZZZZZZZZZZZZZxxxx',
    'xxfffffffxxxxxxxxxxxxxxxxxxxxxxxxxxxxxZZZZZZxxxx',
    'xxxxxuxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxZZZZZZxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxuxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    {
      id: 'cave-stair',
      x: 5,
      y: 19,
      to: {
        areaId: 'icefall-pass',
        warpId: 'cave-mouth',
      },
      exit: 'up',
    },
    {
      id: 'lake-stair',
      x: 41,
      y: 20,
      to: {
        areaId: 'glacier-lake',
        warpId: 'cave-exit',
      },
      exit: 'up',
    },
  ],
  objects: [
    // Track TOWNLIFE-terrace: Solveig's brother, a porter for the doctor's people (a quest find).
    { kind: 'npc', id: 'cave-porter', x: 3, y: 15, facing: 'right' },
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 7,
      y: 14,
      text: 'Beyond this chamber the caves are dark.',
    },
    {
      kind: 'dig',
      id: 'dig-1',
      x: 32,
      y: 7,
    },
    {
      kind: 'dig',
      id: 'dig-2',
      x: 36,
      y: 8,
    },
    {
      kind: 'dig',
      id: 'dig-3',
      x: 40,
      y: 6,
    },
    {
      kind: 'dig',
      id: 'dig-4',
      x: 38,
      y: 11,
    },
    {
      kind: 'sign',
      id: 'extraction-site',
      x: 42,
      y: 12,
      text: 'The deep chamber.',
    },
  ],
  habitats: [
    {
      habitatId: 'ice-caves-galleries',
      rect: [10, 6, 10, 7],
    },
    {
      habitatId: 'ice-caves-dig',
      rect: [30, 5, 14, 9],
    },
  ],
  spawn: {
    x: 5,
    y: 18,
    facing: 'up',
  },
});
