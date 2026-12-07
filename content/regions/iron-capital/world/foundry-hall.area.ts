/**
 * Foundry Hall (track R7): the fire endurance hall, interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on foundry-ward.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'foundry-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Foundry Hall',
  legend: ironHallLegend('fire'),
  ground: [
    '||||||||||||||||||',
    '|oooooovvvvoooooo|',
    '|oooooovvvvoooooo|',
    '|oooooooooooooooo|',
    '|ommmmmmmmmmmmmmo|',
    '|oooooooooooooooo|',
    '|oloooooooooooolo|',
    '|ommmmmmmmmmmmmmo|',
    '|oooooooooooooooo|',
    '|oloooooooooooolo|',
    '|ommmmmmmmmmmmmmo|',
    '|oooooooooooooooo|',
    '|oooooooooooooooo|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'foundry-ward', warpId: 'hall-door' } }],
  objects: [{ kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Foundry Hall.' }],
  spawn: { x: 9, y: 12, facing: 'up' },
});
