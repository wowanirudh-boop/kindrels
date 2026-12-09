/**
 * Portwatch Hall (track R7): the doubles hall (T24), interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on portwatch.
 * Layout (track TOWNLIFE-iron-capital): twin mat courts side by side for doubles, quay boards and two water slips.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'portwatch-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Portwatch Hall',
  legend: ironHallLegend('doubles'),
  ground: [
    '||||||||||||||||||',
    '|qqqqooovvvvooqqq|',
    '|wwooooooooooooww|',
    '|oooooooooooooooo|',
    '|ommmmoooooommmmo|',
    '|ommmmoooooommmmo|',
    '|oooooooooooooooo|',
    '|oooooooovooooooo|',
    '|oooooooooooooooo|',
    '|ommmmoooooommmmo|',
    '|ommmmoooooommmmo|',
    '|oooooooooooooooo|',
    '|wwooooooooooooww|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'portwatch', warpId: 'hall-door' } }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Portwatch Hall.' },
    // The hall trial's steward (LEADERS-iron-capital, `hall-trials.ts`).
    { kind: 'npc', id: 'trial-steward', x: 12, y: 12, facing: 'left' },
  ],
  spawn: { x: 9, y: 12, facing: 'up' },
});
