/**
 * Rootgather Hall (track R8): the grass hall's interior and door only. Its trainers and master
 * are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'rootgather-hall',
  regionId: 'first-wilds',
  kind: 'hall',
  name: 'Rootgather Hall',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '||||||||||||||||',
    '|Y555VVVVVV555Y|',
    '|5555VVVVVV5555|',
    '|5Y5555OO555Y55|',
    '|555Y55OO5555Y5|',
    '|5Y5555O5Y55555|',
    '|55Y55O555555Y5|',
    '|5555O55YY55555|',
    '|5Y55O5555555Y5|',
    '|55555O55Y55555|',
    '|5Y555O555Y5555|',
    '|5555O555555Y55|',
    '|Y5555OOOO5555Y|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'rootgather', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial keeper (track LEADERS-first-wilds; script in ./hall-trials.ts).
    { kind: 'npc', id: 'rootgather-hall-trial-keeper', x: 10, y: 11, facing: 'left' },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 5,
      y: 11,
      text: 'Rootgather Hall: grass, and the philosophy of origin.',
    },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
