/**
 * Timberfall Hall (track R7): the fire endurance hall (T24, the charcoal kilns), interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on timberfall.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'timberfall-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Timberfall Hall',
  legend: ironHallLegend('fire'),
  ground: [
    '||||||||||||||||||',
    '|oooooovvvvoooooo|',
    '|oooooovvvvoooooo|',
    '|oooooooooooooooo|',
    '|oommmoooooommmoo|',
    '|oommmoooooommmoo|',
    '|oommmoooooommmoo|',
    '|oooooooooooooooo|',
    '|oommmoooooommmoo|',
    '|oommmoooooommmoo|',
    '|oommmoooooommmoo|',
    '|oooooooooooooooo|',
    '|oooooooooooooooo|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'timberfall', warpId: 'hall-door' } }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Timberfall Hall.' },
    // The hall trial's steward (LEADERS-iron-capital, `hall-trials.ts`).
    { kind: 'npc', id: 'trial-steward', x: 12, y: 12, facing: 'left' },
  ],
  spawn: { x: 9, y: 12, facing: 'up' },
});
