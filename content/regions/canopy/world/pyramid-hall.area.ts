/**
 * Pyramid Hall (track R5): the ruin dragon hall inside the step-pyramid. Interior and door only; trainers and master are another track's. Broken pillars flank a ruin-floor aisle.
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'pyramid-hall',
  regionId: 'canopy',
  kind: 'hall',
  name: 'Pyramid Hall',
  legend: CANOPY_LEGEND,
  ground: [
    '||||||||||||||||',
    '|uuuuu^^^^uuuuu|',
    '|uuuuu^^^^uuuuu|',
    '|uu2uuuuuuuu2uu|',
    '|uuuuuOOOOuuuuu|',
    '|uu2uuOOOOuu2uu|',
    '|uuuuuOOOOuuuuu|',
    '|uu2uuOOOOuu2uu|',
    '|uuuuuOOOOuuuuu|',
    '|uu2uuOOOOuu2uu|',
    '|uuuuuOOOOuuuuu|',
    '|uuuuuuuuuuuuuu|',
    '|uuuuuuuuuuuuuu|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'lianaway', warpId: 'pyramid-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Pyramid Hall: ruin dragons.' },
    { kind: 'npc', id: 'pyramid-trial-steward', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
