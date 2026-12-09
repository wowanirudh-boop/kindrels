/**
 * Grainhold Hall (track R7): the fighting hall, interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on grainhold.
 * Layout (track TOWNLIFE-iron-capital): hay bales round a big sparring ring and a smaller ring by the door.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'grainhold-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Grainhold Hall',
  legend: ironHallLegend('fighting'),
  ground: [
    '||||||||||||||||||',
    '|jjoooovvvvoooojj|',
    '|ooooovvvvvvooooo|',
    '|oooooooooooooooo|',
    '|oommmmmmmmmmmmoo|',
    '|oommmmmmmmmmmmoo|',
    '|oommmmmmmmmmmmoo|',
    '|oooooooooooooooo|',
    '|jjoooooooooooojj|',
    '|oooommmmmmmmoooo|',
    '|oooommmmmmmmoooo|',
    '|jjoooooooooooojj|',
    '|oooooooooooooooo|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'grainhold', warpId: 'hall-door' } }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Grainhold Hall.' },
    // The hall trial's steward (LEADERS-iron-capital, `hall-trials.ts`).
    { kind: 'npc', id: 'trial-steward', x: 12, y: 12, facing: 'left' },
  ],
  spawn: { x: 9, y: 12, facing: 'up' },
});
