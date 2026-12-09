/**
 * Foundry Hall (track R7): the metal hall (T24), interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on foundry-ward.
 * Layout (track TOWNLIFE-iron-capital): cranes and ore at the dais, girder pillars and two mat lanes like a casting floor.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'foundry-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Foundry Hall',
  legend: ironHallLegend('metal'),
  ground: [
    '||||||||||||||||||',
    '|COoovvvvvvvvooOC|',
    '|oooovvvvvvvvoooo|',
    '|llooooooooooooll|',
    '|ooooOOooooOOoooo|',
    '|oooooooooooooooo|',
    '|llmmmmmmmmmmmmll|',
    '|oooooooooooooooo|',
    '|oooooooooooooooo|',
    '|OOoooollllooooOO|',
    '|oooooooooooooooo|',
    '|ommmmmmooommmmmo|',
    '|oooooooooooooooo|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'foundry-ward', warpId: 'hall-door' } }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Foundry Hall.' },
    // The hall trial's steward (LEADERS-iron-capital, `hall-trials.ts`).
    { kind: 'npc', id: 'trial-steward', x: 12, y: 12, facing: 'left' },
  ],
  spawn: { x: 9, y: 12, facing: 'up' },
});
