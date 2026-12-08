/**
 * Driftmere: the orchard-island town, reached by the gondola from Meadow Steps. The rigger by the plaza
 * hands over the Grapple Line; Updraft Hall (air) stands north. The east path runs into Orchard Rise.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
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
    '^^^^ggTgggTT................gggggg.ggg^^',
    '^^^ggggggTgg................ggTggTgTgg^^',
    '^gggggggggggg..............ggggggggggggg',
    '^GGGGgggggggg...........................',
    '^GGG....................................',
    '^GGG....................................',
    '^gggggggggggg...........................',
    '^gggggggggggg..............ggggggggggggg',
    '^^^ggTg.gggg................ggggggTggg^^',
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
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'apple-seller', x: 30, y: 17, facing: 'down' },
    pickup(37, 18, 'remedy-tonic', { hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 8, y: 12, text: 'Driftmere.' },
    { kind: 'sign', id: 'hall-sign', x: 18, y: 8, text: 'Updraft Hall: air.' },
    { kind: 'npc', id: 'rigger', x: 22, y: 10, facing: 'down' },
    { kind: 'item', id: 'line-rack', x: 24, y: 10, itemId: 'grapple-line', via: 'npc' },
    { kind: 'npc', id: 'arrival-warden', x: 10, y: 17, facing: 'up' },
    { kind: 'npc', id: 'orchard-forager', x: 36, y: 12, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'updraft-glider', x: 24, y: 8, facing: 'up' },
    { kind: 'npc', id: 'gondola-pilot', x: 5, y: 12, facing: 'down' },
    { kind: 'npc', id: 'grove-gardener', x: 19, y: 24, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'island-student', x: 12, y: 19, facing: 'up', wander: { radius: 1 } },
  ],
  spawn: { x: 5, y: 14, facing: 'right' },
});

/** The mending house and the store (track WD-sky-shelf, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 30, y: 4 },
  store: { x: 5, y: 20, sign: { x: 10, y: 23 } },
});
