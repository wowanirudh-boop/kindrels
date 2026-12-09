/**
 * Stonecircle Hall (track R8): the terra hall's interior and door only. Its trainers and
 * master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'stonecircle-hall',
  regionId: 'first-wilds',
  kind: 'hall',
  name: 'Stonecircle Hall',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '||||||||||||||||',
    '|2222VVVVVV2222|',
    '|2K22VVVVVV22K2|',
    '|222222OO222222|',
    '|22KKK2OO2KKK22|',
    '|22K2222222K222|',
    '|22K22KKK22K222|',
    '|2222KK2KK22222|',
    '|22K22KKK22K222|',
    '|22K2222222K222|',
    '|22KKK2OO2KKK22|',
    '|222222OO222222|',
    '|2K2222OO2222K2|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'stonecircle', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial keeper (track LEADERS-first-wilds; script in ./hall-trials.ts).
    { kind: 'npc', id: 'stonecircle-hall-trial-keeper', x: 10, y: 11, facing: 'left' },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 5,
      y: 11,
      text: 'Stonecircle Hall: terra, and the philosophy of endurance.',
    },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
