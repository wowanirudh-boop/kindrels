/**
 * Driftmere: the orchard-island town, reached by the gondola from Meadow Steps. The rigger by the plaza
 * hands over the Grapple Line; Updraft Hall (air) stands north. The east path runs into Orchard Rise.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'driftmere',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Driftmere',
  climate: 'forest',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^gg^g^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^ggggTgggggggT^^^^^^^^^^^^',
    '^^^^^^^^^^^gggLLLLLLLLLLLLTgggHHHHH^^^^^',
    '^^^^HHHHHgTTggLLLLLLLLLLLLggggHHHHH^^^^^',
    '^^^^HHHHHgggggLLLLLLLLLLLLggggHHDHH^^^^^',
    '^^^^HHDHHTTgggLLLLLLDLLLLLggTggT.gg^^^^^',
    '^^^^^g.Tgggg................gggggggg^^^^',
    '^^^^ggggTggg................TgTgTgggg^^^',
    '^^^^ggTgggTT................gggggggggg^^',
    '^^^ggggggTgg................ggTggTgTgg^^',
    '^gggggggggggg..............ggggggggggggg',
    '^GGGGgggggggg...........................',
    '^GGG....................................',
    '^GGG....................................',
    '^gggggggggggg...........................',
    '^gggggggggggg..............ggggggggggggg',
    '^^^ggTgggggg................ggggggTggg^^',
    '^^^gggggggggggTggTgggggggTggTgggggTTgg^^',
    '^^^^THHHHHTggTgTTgTTgTgggggTggHHHHHgT^^^',
    '^^^^gHHHHHgggTgggggggTgTgTgTggHHHHHgg^^^',
    '^^^^^HHDHHgTTgggggggggggggggggHHDHHg^^^^',
    '^^^^^^g.TgggTgTTTgggTgTggTggTTgg.gg^^^^^',
    '^^^^^^^gggggggTgggggTggTTgggggggTg^^^^^^',
    '^^^^^^^^^gggTTggTTggggggggTggTgg^^^^^^^^',
    '^^^^^^^^^^gTggTggTTgggTgTgggTT^^^^^^^^^^',
    '^^^^^^^^^^^^^ggTTggggTgggTg^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^g^gggggg^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    {
      id: 'gondola-meadow',
      x: 3,
      y: 14,
      to: { areaId: 'meadow-steps', warpId: 'gondola-driftmere' },
      exit: 'right',
    },
    { id: 'hall-door', x: 20, y: 7, to: { areaId: 'updraft-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [{ edge: 'right', areaId: 'orchard-rise', offset: 0, range: [12, 18] }],
  objects: [
    { kind: 'sign', id: 'town-sign', x: 8, y: 12, text: 'Driftmere.' },
    { kind: 'sign', id: 'hall-sign', x: 18, y: 8, text: 'Updraft Hall: air.' },
    { kind: 'npc', id: 'rigger', x: 22, y: 10, facing: 'down' },
    { kind: 'item', id: 'line-rack', x: 24, y: 10, itemId: 'grapple-line', via: 'npc' },
    { kind: 'npc', id: 'arrival-warden', x: 10, y: 17, facing: 'up' },
  ],
  spawn: { x: 5, y: 14, facing: 'right' },
});
