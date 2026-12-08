/**
 * Grassreach Hall (track R3): the precision hall's interior and door only. Its trainers and hall
 * master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'grassreach-hall',
  regionId: 'starwell',
  kind: 'hall',
  name: 'Grassreach Hall',
  legend: STARWELL_LEGEND,
  ground: [
    '||||||||||||||||',
    '|77777vvvv77777|',
    '|77777vvvv77777|',
    '|77878777787877|',
    '|77777777777777|',
    '|77777777777777|',
    '|77878777787877|',
    '|77777777777777|',
    '|77777777777777|',
    '|77878777787877|',
    '|77777777777777|',
    '|77777777777777|',
    '|77777777777777|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'grassreach', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 7,
      y: 11,
      text: 'Grassreach Hall: precision. Whoever moves first sets the beat.',
    },
    // The trial keeper (track LEADERS-starwell, `hall-trials.ts`): teaches the counter to the master's plan.
    { kind: 'npc', id: 'trial-keeper', x: 11, y: 12, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
