/**
 * Driftmere: the orchard town (redrawn by track TOWNLIFE-sky-shelf). No square and no grid: one
 * lane winds from the gondola platform on the west cliff, north between the apple rows, round
 * the town's landmark, the mist pond, whose updraft spout throws spray straight up, and east to
 * Orchard Rise. Updraft Hall stands on the rise to the north-east, with the mending house beside
 * it; the store sits in the south orchard rows. Houses are green-roofed cottages in twos and
 * threes among the trees. The cider press (west) can be entered.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor } from './interiors';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'driftmere',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Driftmere',
  climate: 'forest',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^ggggggggggggg^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^ggggggggggggLLLLLLLLLL^^^^^^^^^^',
    '^^^^^^^^^TgTgTgTgTggggggLLLLLLLLLLgg^^^^^^^^',
    '^^^^^^^gggggggggggggggggLLLLLLLLLLgggg^^^^^^',
    '^^^^^^ggggggggggggggggggLLLLLDLLLLggggg^^^^^',
    '^^^^gggggTgTgTgTgTggggggggggg.ggggggggggg^^^',
    '^^^zzzzzgggggggggggg.gggggggg.gggggggggggg^^',
    '^^gzzzzzgggggggggggg.gggggTgg.ggggggTgggggg^',
    '^^gzzDzzg............gggggggg.ggggggggggggg^',
    '^gggg.ggg.gggggggggg.gggggggg.ggggggggggTgg^',
    '^gggg.ggg.gggggTgggg...........ggggggggggggg',
    '^GGGg.ggg.gggTgggg.......ggggg.ggggg........',
    '^GGG.......ggggg....ggg....ggg..............',
    '^GGGgggggg.gggg..g~~~~~~~g..gg..............',
    '^ggggggggg.ggg..g~~~~~~~~~g..ggggggg........',
    '^ggggggggg......~~~~yyy~~~~..ggggggggggggggg',
    '^gggTggggggggg..g~~~~~~~~~g...ggggggggggggg^',
    '^gggggTgTgTgTgT..g~~~~~~~g..g.gzzzzgggggggg^',
    '^^gggggggggggggg....ggg....gg.gzzzzgzzzzzgg^',
    '^^gggggggggggggggg.......gggg.gzDzzgzzzzzgg^',
    '^^^gggTgTgTgTgTgTgTggggTggggg.ggggggzzDzzg^^',
    '^^^^ggggggggggggggggggggggggg............^^^',
    '^^^^^^gggggggggggggggggggggTggggggggggg^^^^^',
    '^^^^^^^gTgTgTgTgTgTggggggggggggggggggg^^^^^^',
    '^^^^^^^^^gggggggggggggggggggggggggTg^^^^^^^^',
    '^^^^^^^^^^^^ggggggggggggggggggggg^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^ggggggggggggg^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    {
      id: 'gondola-meadow',
      x: 3,
      y: 14,
      to: { areaId: 'meadow-steps', warpId: 'gondola-driftmere' },
      exit: 'right',
    },
    { id: 'hall-door', x: 29, y: 6, to: { areaId: 'updraft-hall', warpId: 'entrance' }, exit: 'down' },
    homeDoor('driftmere', 5, 10),
  ],
  seams: [{ edge: 'right', areaId: 'orchard-rise', offset: 0, range: [12, 18] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'apple-seller', x: 7, y: 24, facing: 'up' },
    pickup(37, 18, 'remedy-tonic', { hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 6, y: 13, text: 'Driftmere. The orchard island.' },
    { kind: 'sign', id: 'hall-sign', x: 28, y: 7, text: 'Updraft Hall: air.' },
    {
      kind: 'sign',
      id: 'spout-sign',
      x: 15,
      y: 17,
      text: 'The mist pond. The updraft lifts its spray, and the spray waters the orchard.',
    },
    { kind: 'npc', id: 'rigger', x: 31, y: 8, facing: 'down' },
    { kind: 'item', id: 'line-rack', x: 33, y: 8, itemId: 'grapple-line', via: 'npc' },
    { kind: 'npc', id: 'arrival-warden', x: 8, y: 15, facing: 'up' },
    { kind: 'npc', id: 'orchard-forager', x: 36, y: 12, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'updraft-glider', x: 31, y: 10, facing: 'up' },
    { kind: 'npc', id: 'gondola-pilot', x: 2, y: 12, facing: 'down' },
    // TOWNLIFE: the gardener gives the town's quest from the apple rows.
    { kind: 'npc', id: 'grove-gardener', x: 9, y: 21, facing: 'right' },
    { kind: 'npc', id: 'island-student', x: 26, y: 13, facing: 'up', wander: { radius: 1 } },
  ],
  spawn: { x: 5, y: 14, facing: 'right' },
});

/** The mending house and the store (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 35, y: 6 }, store: { x: 12, y: 19 } });
